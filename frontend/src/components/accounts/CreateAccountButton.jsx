import { useState } from 'react';
import { Plus } from 'lucide-react';
import Dialog from '@mui/material/Dialog';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import { createAccount } from '../../api/accountApi';

export default function CreateAccountButton({onSuccess}) {
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [data,setData]=useState({name:'',type:'checking',openingBalance:'',creditLimit:'',dueDay:''});
 const change=e=>setData({...data,[e.target.name]:e.target.value});
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{const payload={name:data.name,type:data.type,openingBalance:data.openingBalance};if(data.type==='credit_card'){payload.creditLimit=data.creditLimit;payload.dueDay=Number(data.dueDay);}await createAccount(payload);setOpen(false);setData({name:'',type:'checking',openingBalance:'',creditLimit:'',dueDay:''});onSuccess();}catch(err){setError(err.response?.data?.message||'Could not create account.');}finally{setBusy(false);}};
 return <><Button onClick={()=>setOpen(true)} className="flex items-center gap-2"><Plus size={18}/>Create Account</Button><Dialog open={open} onClose={()=>setOpen(false)} fullWidth maxWidth="sm"><form onSubmit={submit} className="space-y-5 p-6"><h2 className="text-2xl font-semibold">Create Account</h2><Input label="Account Name" name="name" value={data.name} onChange={change} required maxLength={50}/><Select label="Account Type" name="type" value={data.type} onChange={change}><option value="checking">Checking</option><option value="savings">Savings</option><option value="cash">Cash</option><option value="wallet">Wallet</option><option value="credit_card">Credit card</option></Select><Input label={data.type==='credit_card'?'Amount currently owed':'Opening Balance'} name="openingBalance" type="number" step="0.01" min="0" value={data.openingBalance} onChange={change} required/>{data.type==='credit_card'&&<><Input label="Credit Limit" name="creditLimit" type="number" step="0.01" min="0.01" value={data.creditLimit} onChange={change} required/><Input label="Due Day" name="dueDay" type="number" min="1" max="31" value={data.dueDay} onChange={change} required/></>}{error&&<p role="alert" className="text-red-600">{error}</p>}<Button type="submit" disabled={busy} className="w-full">{busy?'Creating...':'Create Account'}</Button></form></Dialog></>;
}
