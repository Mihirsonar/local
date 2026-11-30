import {validationResult} from "express-validator";

export const validate=(req,res,next)=>{
 const errors = validationResult(req);
if(errors.isEmpty()){
    return next();
}

const extractedErrors = errors.array().map(err => ({
    [err.path || err.param]: err.msg
}));
 return res.status(400).json({ errors: extractedErrors });
}
