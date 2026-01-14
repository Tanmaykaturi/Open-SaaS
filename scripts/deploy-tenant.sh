#!/bin/bash

# Tenant Helm Deployment Script (Minimal SSD)

if [ -z "$1" ]; then
    echo "Usage: $0 <tenant-id>"
    echo "Example: $0 test-tenant"
    exit 1
fi

TENANT_ID=$1
NAMESPACE="tenant-$TENANT_ID"
HOST="$TENANT_ID.ssd-uat.opsmx.org"
CHART_PATH="../../charts/ssd"
MINIMAL_VALUES="$CHART_PATH/ssd-minimal-values.yaml"

echo "------------------------------------------------"
echo "📦 Provisioning Tenant: $TENANT_ID"
echo "🌐 URL: https://$HOST"
echo "📁 Namespace: $NAMESPACE"
echo "------------------------------------------------"

# 1. Run Helm Upgrade/Install
helm upgrade --install "$TENANT_ID" "$CHART_PATH" \
  -f "$MINIMAL_VALUES" \
  --set global.ssdUI.host="$HOST" \
  -n "$NAMESPACE" \
  --create-namespace

echo "------------------------------------------------"
echo "✅ Helm Deployment Applied Successfully!"
echo "------------------------------------------------"
echo "Next steps:"
echo "1. Verify pods:    kubectl get pods -n $NAMESPACE"
echo "2. Apply secrets:  kubectl apply -f $CHART_PATH/job\ \(4\).yaml -n $NAMESPACE"
echo "------------------------------------------------"
