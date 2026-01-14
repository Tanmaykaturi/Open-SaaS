# OpenSaaS Control Plane & Tenant Provisioning POC

This repository contains the full source code and infrastructure-as-code (Helm) for the OpenSaaS Tenant Provisioning system.

## 📂 Repository Structure

```text
.
├── app/                        # OpenSaaS Management UI (Wasp-based)
├── provisioner/                # Infrastructure Provisioning Webhook (Node.js)
├── charts/                     # Helm Charts
│   ├── integrated-control-plane/ # Unified Chart (App + Prov + DB + Seed SSD)
│   └── ssd/                    # Base SSD Tenant Chart
├── scripts/                    # Automation Scripts
│   ├── wasp-setup.sh           # Local UI environment setup
│   └── deploy-tenant.sh        # Manual tenant provisioning script
└── docs/                       # Project documentation and reports
```

## 🚀 Quick Start

### 1. Control Plane Deployment (Kubernetes)
To deploy the entire management stack (UI, Provisioner, and Database) and a default "demo" tenant:
```bash
cd charts/integrated-control-plane
helm dependency update
helm install opensaas-control-plane .
```

### 2. Local UI Development
To run the management dashboard on your local machine:
```bash
./scripts/wasp-setup.sh
cd app
wasp start
```

## 🛠️ Key Components

### Tenant Management UI (`/app`)
A React/Node.js application built on Wasp that provides a dashboard at `/tenants` to manage the lifecycle of your customers.

### Provisioner Webhook (`/provisioner`)
A high-performance Node.js service that translates UI requests into real-time Kubernetes deployments using `helm` and `kubectl`.

### Integrated Helm Chart (`/charts/integrated-control-plane`)
A "Single Command" deployment package that links all services using internal Kubernetes DNS and sets up the required RBAC permissions automatically.

## 📝 Documentation
See the `docs/` folder for the full project walkthrough and technical reports.
