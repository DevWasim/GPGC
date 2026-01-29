const { AdminLog } = require('../models');

const auditLogger = (action, entityType) => {
    return async (req, res, next) => {
        res.on('finish', async () => {
            // Only log successful operations
            if (res.statusCode >= 200 && res.statusCode < 300) {
                try {
                    const logData = {
                        admin_id: req.user ? req.user.id : null,
                        action: action,
                        entity_type: entityType,
                        ip_address: req.ip,
                        user_agent: req.get('User-Agent'),
                        details: JSON.stringify({
                            params: req.params,
                            query: req.query,
                            body: req.method !== 'GET' ? req.body : undefined
                        })
                    };

                    // Attempt to capture entity ID from params
                    if (req.params.id) {
                        logData.entity_id = req.params.id.toString();
                    }

                    if (logData.admin_id) {
                        await AdminLog.create(logData);
                    }
                } catch (err) {
                    console.error('Audit logging failed:', err);
                }
            }
        });

        next();
    };
};

module.exports = auditLogger;
