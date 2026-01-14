import { useState } from 'react';
import { useQuery, useAction, getTenants, createTenant, provisionTenant } from 'wasp/client/operations';
import { Link } from 'react-router-dom';

export default function TenantListPage() {
    const { data: tenants, isLoading, error } = useQuery(getTenants);
    const createTenantAction = useAction(createTenant);

    const [newTenantId, setNewTenantId] = useState('');
    const [newCustomerName, setNewCustomerName] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const handleCreate = async () => {
        if (!newTenantId || !newCustomerName) return;
        try {
            setIsCreating(true);
            await createTenantAction({
                tenantId: newTenantId,
                customerName: newCustomerName
            });
            setNewTenantId('');
            setNewCustomerName('');
            // Query executes automatically invalidation
        } catch (e: any) {
            window.alert('Error creating tenant: ' + e.message);
        } finally {
            setIsCreating(false);
        }
    };

    if (error) {
        return <div className="p-8 text-red-500">Error loading tenants: {error.message}</div>;
    }

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">Tenant Registry</h1>

            {/* Create Form */}
            <div className="bg-white p-6 rounded-lg shadow mb-8 border border-neutral-200">
                <h2 className="text-xl font-semibold mb-4">Create New Tenant</h2>
                <div className="flex gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Tenant ID (Slug)"
                        className="border p-2 rounded flex-1"
                        value={newTenantId}
                        onChange={e => setNewTenantId(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="Customer Name"
                        className="border p-2 rounded flex-1"
                        value={newCustomerName}
                        onChange={e => setNewCustomerName(e.target.value)}
                    />
                    <button
                        onClick={handleCreate}
                        disabled={isCreating}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                        {isCreating ? 'Creating...' : 'Create'}
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="bg-white rounded-lg shadow overflow-hidden border border-neutral-200">
                <table className="min-w-full">
                    <thead className="bg-neutral-50 border-b">
                        <tr>
                            <th className="text-left p-4">Customer</th>
                            <th className="text-left p-4">Tenant ID</th>
                            <th className="text-left p-4">Status</th>
                            <th className="text-left p-4">K8s Namespace</th>
                            <th className="text-left p-4">Created</th>
                            <th className="text-left p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && <tr><td colSpan={6} className="p-4 text-center">Loading...</td></tr>}
                        {/* error handled above */}
                        {tenants?.map(tenant => (
                            <tr key={tenant.id} className="border-b hover:bg-neutral-50">
                                <td className="p-4 font-medium">{tenant.customerName}</td>
                                <td className="p-4 font-mono text-sm">{tenant.tenantId}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold
                    ${tenant.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                                            tenant.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'}`}>
                                        {tenant.status}
                                    </span>
                                </td>
                                <td className="p-4 font-mono text-xs text-neutral-500">{tenant.k8sNamespace}</td>
                                <td className="p-4 text-sm text-neutral-500">
                                    {new Date(tenant.createdAt).toLocaleDateString()}
                                </td>
                                <td className="p-4">
                                    {tenant.status === 'REQUESTED' && (
                                        <ProvisionButton tenantId={tenant.tenantId} />
                                    )}
                                    {tenant.status === 'ACTIVE' && (
                                        <a href={`http://${tenant.tenantId}.localhost:3000`} target="_blank" className="text-blue-600 hover:underline text-sm">Open App</a>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {!isLoading && tenants?.length === 0 && (
                            <tr><td colSpan={6} className="p-4 text-center text-neutral-500">No tenants found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function ProvisionButton({ tenantId }: { tenantId: string }) {
    const provisionAction = useAction(provisionTenant);
    const [loading, setLoading] = useState(false);

    const handleClick = async () => {
        if (!confirm(`Provision infrastructure for ${tenantId}?`)) return;
        setLoading(true);
        try {
            await provisionAction({ tenantId });
            // Invalidation happens automatically
        } catch (e: any) {
            alert('Provisioning failed: ' + e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleClick}
            disabled={loading}
            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 disabled:opacity-50"
        >
            {loading ? 'Starting...' : 'Provision'}
        </button>
    );
}
