const fs = require('fs');
const https = require('https');

const yarnLockPath = '/Users/limin/work/aoc-desktop/yarn.lock';

function getHostnamesFromYarnLock(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const hostnames = new Set();
    
    // Regex to find URLs inside 'resolved' and 'other_urls'
    const urlRegex = /https:\/\/([a-zA-Z0-9.-]+)/g;
    let match;

    while ((match = urlRegex.exec(content)) !== null) {
        hostnames.add(match[1]);
    }

    return Array.from(hostnames);
}


function checkCertificate(hostname) {
    return new Promise((resolve) => {
        const options = {
            hostname: hostname,
            port: 443,
            method: 'HEAD',
            agent: false, // Create a new agent for each request
        };

        const req = https.request(options, (res) => {
            const cert = res.socket.getPeerCertificate();
            if (cert && cert.valid_to) {
                const expiryDate = new Date(cert.valid_to);
                if (expiryDate < new Date()) {
                    resolve({ hostname, status: 'expired', detail: `Expired on ${expiryDate.toUTCString()}` });
                } else {
                    resolve({ hostname, status: 'valid', detail: `Expires on ${expiryDate.toUTCString()}` });
                }
            } else {
                resolve({ hostname, status: 'error', detail: 'Could not retrieve certificate information.' });
            }
        });

        req.on('error', (e) => {
            // This is where certificate errors are caught
            if (e.code && e.code.includes('CERT')) {
                 resolve({ hostname, status: 'expired', detail: e.message });
            } else {
                resolve({ hostname, status: 'error', detail: `Connection error: ${e.message}` });
            }
        });
        
        req.setTimeout(5000, () => {
            req.destroy();
            resolve({ hostname, status: 'error', detail: 'Request timed out.' });
        });

        req.end();
    });
}

async function main() {
    try {
        const hostnames = getHostnamesFromYarnLock(yarnLockPath);
        if (hostnames.length === 0) {
            console.log('No registry hostnames found in yarn.lock.');
            return;
        }
        
        console.log(`Found ${hostnames.length} unique hostnames to check in yarn.lock.`);
        console.log('Checking certificates, this may take a moment...');

        const results = await Promise.all(hostnames.map(checkCertificate));

        console.log('\n--- Certificate Check Results ---');
        const expired = [];
        const errors = [];

        results.forEach(r => {
            if (r.status === 'expired') {
                expired.push(r);
            } else if (r.status === 'error') {
                errors.push(r);
            }
        });

        if (expired.length > 0) {
            console.log('\n🚨 Found expired registry certificates:');
            expired.forEach(r => {
                console.log(` - ${r.hostname}: ${r.detail}`);
            });
        } else {
            console.log('\n✅ All registry certificates appear to be valid.');
        }
        
        if (errors.length > 0) {
            console.log('\n⚠️ Encountered errors while checking some hosts:');
            errors.forEach(r => {
                console.log(` - ${r.hostname}: ${r.detail}`);
            });
        }

    } catch (error) {
        console.error('\nAn unexpected error occurred:', error);
    }
}

main();
