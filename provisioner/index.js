const express = require('express');
const bodyParser = require('body-parser');
const { exec } = require('child_process');
const app = express();
app.use(bodyParser.json());

app.post('/provision', (req, res) => {
    const { tenantId, values } = req.body;
    console.log(`Received provision request for ${tenantId}`);

    if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
    }

    const namespace = `tenant-${tenantId}`;
    const host = `${tenantId}.ssd-uat.opsmx.org`;
    const command = `helm upgrade --install ${tenantId} ../../../charts/ssd -f ../../../charts/ssd/ssd-minimal-values.yaml --set global.ssdUI.host=${host} -n ${namespace} --create-namespace`;

    // Real implementation:
    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`[ERROR] Helm execution failed: ${error.message}`);
            console.error(`[STDERR] ${stderr}`);
            return res.status(500).json({
                status: 'FAILED',
                error: error.message,
                details: stderr
            });
        }

        console.log(`[SUCCESS] Helm applied for ${tenantId}`);
        console.log(`[STDOUT] ${stdout}`);

        res.json({
            status: 'ACTIVE',
            urls: {
                ui: `https://${host}`,
                api: `https://api-${host}`
            }
        });
    });
});

app.listen(4000, '0.0.0.0', () => console.log('Provisioner running on port 4000 (0.0.0.0)'));
