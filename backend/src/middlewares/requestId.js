const { randomUUID } = require('node:crypto');
const logger=require('../config/logger');
module.exports=(req,res,next)=>{const supplied=req.get('X-Request-Id');const id=supplied&&/^[A-Za-z0-9._:-]{1,128}$/.test(supplied)?supplied:randomUUID();req.id=id;req.log=logger.child({requestId:id});res.set('X-Request-Id',id);next();};
