const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
function createLoggerMiddleware(io) {
    let tokenUsage = {};             // { email: { endpoint: count } }
    let currentActiveUsers = new Set(); // users currently making requests

    return (req, res, next) => {
        let email = 'unknown';

        // Record request start time and CPU/RAM
        const requestStart = process.hrtime.bigint();
        const startCpu = process.cpuUsage();
        const startMem = process.memoryUsage();

        // Decode JWT token to get user email
        const authHeader = req.headers['authorization'];
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            try {
                const decoded = jwt.decode(token);
                if (decoded && decoded.email) {
                    email = decoded.email;

                    // Per-endpoint token counter
                    if (!tokenUsage[email]) tokenUsage[email] = {};
                    if (!tokenUsage[email][req.originalUrl]) tokenUsage[email][req.originalUrl] = 0;
                    tokenUsage[email][req.originalUrl] += 1;
                }
            } catch (err) {
                console.error('JWT decode error:', err.message);
            }
        }

        // Skip OPTIONS requests
        if (req.method === 'OPTIONS') return next();

        // Add user to currently active users
        if (email !== 'unknown') currentActiveUsers.add(email);

        res.on('finish', () => {
            // Remove user from active users after request finishes
            if (email !== 'unknown') currentActiveUsers.delete(email);

            // Calculate request duration in seconds
            const requestEnd = process.hrtime.bigint();
            const totalResponseTimeS = Number(requestEnd - requestStart) / 1_000_000_000;

            // CPU and RAM usage for this request
            const endCpu = process.cpuUsage(startCpu);
            const endMem = process.memoryUsage();
            const ramDiffMB = ((endMem.rss - startMem.rss) / 1024 / 1024).toFixed(2);
            const cpuUserS = (endCpu.user / 1_000_000).toFixed(3);
            const cpuSystemS = (endCpu.system / 1_000_000).toFixed(3);

            // Overall process usage
            const overallRamMB = (endMem.rss / 1024 / 1024).toFixed(2);
            const overallCpuUsage = process.cpuUsage();
            const overallCpuUserS = (overallCpuUsage.user / 1_000_000).toFixed(3);
            const overallCpuSystemS = (overallCpuUsage.system / 1_000_000).toFixed(3);

            const logData = {
                timestamp: new Date().toISOString(),
                endpoint: req.originalUrl,
                ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
                email,
                // Updated: total token usage per email and per endpoint
                allTokenUsage: tokenUsage,
                // Updated: list of currently active emails
                currentActiveUsers: Array.from(currentActiveUsers),
                requestResourceUsage: {
                    ramMB: ramDiffMB,
                    cpuUserS,
                    cpuSystemS
                },
                overallResourceUsage: {
                    ramMB: overallRamMB,
                    cpuUserS: overallCpuUserS,
                    cpuSystemS: overallCpuSystemS
                },
                totalResponseTimeS: totalResponseTimeS.toFixed(3)
            };

            // console.log(logData);

            // Emit to frontend via socket.io
            io.emit('api_call', logData);

            // Append log to file
            // const logFilePath = path.join(__dirname, 'api_log.txt');
            const logString = `${logData.timestamp} | Endpoint: ${logData.endpoint} | IP: ${logData.ip} | Email: ${logData.email} | CurrentActiveUsers: ${logData.currentActiveUsers.join(', ')} | Request_RAM(MB): ${logData.requestResourceUsage.ramMB} | Request_CPU_User(s): ${logData.requestResourceUsage.cpuUserS} | Request_CPU_System(s): ${logData.requestResourceUsage.cpuSystemS} | Overall_RAM(MB): ${logData.overallResourceUsage.ramMB} | Overall_CPU_User(s): ${logData.overallResourceUsage.cpuUserS} | Overall_CPU_System(s): ${logData.overallResourceUsage.cpuSystemS} | RespTime(s): ${logData.totalResponseTimeS} | AllTokenUsage: ${JSON.stringify(logData.allTokenUsage)}\n`;

            // fs.appendFile(logFilePath, logString, (err) => {
            //     if (err) console.error('Error writing log to file:', err);
            // });
        });

        next();
    };
}

module.exports = createLoggerMiddleware;
