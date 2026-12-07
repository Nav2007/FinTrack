const service = require('../services/accountServices');
exports.getAccounts = async (req,res,next) => { try { res.json({ accounts: await service.getAccounts(req.user.userId) }); } catch(e) { next(e); } };
exports.createAccount = async (req,res,next) => { try { const id=await service.createAccount(req.body,req.user.userId); res.status(201).json({message:'Account created successfully.',id}); } catch(e) { next(e); } };
exports.updateAccount = async (req,res,next) => { try { await service.updateAccount(req.validatedParams.id,req.user.userId,req.body); res.json({message:'Account updated successfully.'}); } catch(e) { next(e); } };
