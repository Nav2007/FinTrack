const service=require('../services/transactionServices');
exports.createTransaction=async(req,res,next)=>{try{const id=await service.createTransaction(req.body,req.user.userId);res.status(201).json({message:'Transaction created successfully.',id});}catch(e){next(e);}};
exports.getTransactions=async(req,res,next)=>{try{const {transactions,nextCursor}=await service.getTransactions(req.user.userId,req.validatedQuery);res.json({message:'Transactions fetched successfully.',transactions,nextCursor});}catch(e){next(e);}};
exports.deleteTransaction=async(req,res,next)=>{try{await service.deleteTransaction(req.validatedParams.transactionId,req.user.userId);res.json({message:'Transaction deleted successfully.'});}catch(e){next(e);}};
