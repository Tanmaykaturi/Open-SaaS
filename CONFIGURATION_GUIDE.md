# 🛠️ Configuration & Setup Guide for New Users

This guide outlines exactly which fields and files you need to modify to get the OpenSaaS Control Plane running in your own environment.

---

## 1. Wasp Management UI (`/app`)

### `.env.server` (Required)
Create this file in the `app/` directory. You **must** update these fields:
- `DATABASE_URL`: Connection string to your PostgreSQL instance.
- `PROVISIONER_URL`: The URL where your Provisioner service is reachable (e.g., `http://provisioner-service:4000`).
- `WASP_WEB_CLIENT_URL`: The public URL of your UI (e.g., `http://localhost:3000`).
- `WASP_SERVER_URL`: The public URL of your server backend.
- `JWT_SECRET`: A long, random string for session security.

---

## 2. Integrated Helm Chart (`/charts/integrated-control-plane`)

### `values.yaml` (Required)
Modify these fields before running `helm install`:

#### Provisioner Configuration
- `provisioner.image.repository`: Set this to your own Docker registry path if you push the image.
- `provisioner.service.type`: Change from `LoadBalancer` to `ClusterIP` if you are using an Ingress.

#### OpenSaaS App Configuration
- `opensaas.env.jwtSecret`: **Crucial:** Change this for production security.
- `opensaas.env.waspServerUrl`: Set to your production domain.
- `opensaas.env.waspWebClientUrl`: Set to your production domain.

#### Seed Instance (Optional)
- `seedInstance.enabled`: Set to `false` if you don't want an initial SSD tenant created automatically.
- `seedInstance.ssd.global.ssdUI.host`: Change this to a domain name that matches your cluster's Ingress/DNS controller.

---

## 3. SSD Base Chart (`/charts/ssd`)

### `ssd-minimal-values.yaml`
If you want to change the default "recipe" for all new tenants, update this file:
- `minio.persistence.size`: Default is `10Gi`. Reduce if you have limited storage.
- `global.ssdUI.host`: This is a placeholder; the Provisioner will override this dynamically for every tenant.

---

## 4. Provisioner Service (`/provisioner`)

### `index.js` (Infrastructure Logic)
If your directory structure or Helm chart naming changes, update these constants:
- `CHART_PATH`: Point this to the absolute or relative path of the `/charts/ssd` folder.
- `host`: Update the domain suffix (e.g., `.opsmx.org`) in the string generation logic to match your organization's domain.

---

## 🚀 Deployment Checklist
1. [ ] Update `app/.env.server` with local secrets.
2. [ ] Build and push the Provisioner Docker image (`/provisioner/Dockerfile`).
3. [ ] Run `helm dependency update` in `charts/integrated-control-plane`.
4. [ ] Update `charts/integrated-control-plane/values.yaml` with your image paths and domains.
5. [ ] Deploy: `helm install control-plane .`
