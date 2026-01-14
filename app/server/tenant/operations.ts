import type { Tenant } from "wasp/entities";
import { HttpError } from "wasp/server";
import type { CreateTenant, GetTenants, ProvisionTenant } from "wasp/server/operations";

type CreateTenantInput = {
    tenantId: string;
    customerName: string;
    cloudRegion?: string;
    authIssuer?: string;
};

export const createTenant: CreateTenant<CreateTenantInput, Tenant> = async (args, context) => {
    if (!context.user) { throw new HttpError(401); }

    // Basic validation
    if (!args.tenantId || !args.customerName) {
        throw new HttpError(400, "Missing required fields");
    }

    // Check uniqueness (handled by DB, but good to check)
    const existing = await context.entities.Tenant.findUnique({
        where: { tenantId: args.tenantId }
    });
    if (existing) {
        throw new HttpError(409, "Tenant ID already exists");
    }

    return context.entities.Tenant.create({
        data: {
            tenantId: args.tenantId,
            customerName: args.customerName,
            cloudRegion: args.cloudRegion || "us-east-1",
            authIssuer: args.authIssuer,
            status: "REQUESTED",
            k8sNamespace: `tenant-${args.tenantId}`
        }
    });
};

export const provisionTenant: ProvisionTenant<{ tenantId: string }, void> = async (args, context) => {
    if (!context.user) throw new HttpError(401);

    const tenant = await context.entities.Tenant.findUnique({
        where: { tenantId: args.tenantId }
    });
    if (!tenant) throw new HttpError(404, "Tenant not found");

    // Update status to PROVISIONING
    await context.entities.Tenant.update({
        where: { id: tenant.id },
        data: { status: "PROVISIONING" }
    });

    try {
        // Call Webhook
        const provisionerUrl = process.env.PROVISIONER_URL || 'http://127.0.0.1:4000';
        const response = await fetch(`${provisionerUrl}/provision`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tenantId: args.tenantId,
                // TODO: Pass actual values
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.details || errorData.error || `Provisioner returned ${response.status}`);
        }

        const result = await response.json();

        // Update to ACTIVE (or whatever result says)
        await context.entities.Tenant.update({
            where: { id: tenant.id },
            data: {
                status: result.status,
                // Save URLs if we added columns for them
            }
        });
    } catch (e: any) {
        console.error("Provisioning failed. Full error:", e);
        await context.entities.Tenant.update({
            where: { id: tenant.id },
            data: { status: "FAILED" }
        });
        throw new HttpError(500, "Provisioning failed: " + e.message);
    }
};

export const getTenants: GetTenants<void, Tenant[]> = async (_args, context) => {
    if (!context.user) { throw new HttpError(401); }
    return context.entities.Tenant.findMany({
        orderBy: { createdAt: 'desc' }
    });
};
