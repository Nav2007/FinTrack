import { Landmark,CreditCard,Wallet } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
const labels={checking:'Checking',savings:'Savings',cash:'Cash',wallet:'Wallet',credit_card:'Credit card'};
export default function AccountCard({account}){
 const credit=account.type==='credit_card';const Icon=credit?CreditCard:account.type==='cash'||account.type==='wallet'?Wallet:Landmark;
 const owed=String(account.balance).startsWith('-')?String(account.balance).slice(1):account.balance;
 return <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm" style={{borderLeft:`6px solid ${account.color}`}}><div className="flex items-center gap-3"><Icon size={23} style={{color:account.color}}/><div><h2 className="font-semibold text-lg">{account.name}</h2><p className="text-sm text-gray-500">{labels[account.type]}</p></div></div><div className="mt-5"><p className="text-sm text-gray-500">{credit?'Owed':'Balance'}</p><h3 className="text-2xl font-bold">{formatCurrency(credit?owed:account.balance,account.currency)}</h3>{credit&&<><div className="mt-2 flex justify-between text-sm"><span className="text-gray-500">Credit limit</span><span>{formatCurrency(account.creditLimit,account.currency)}</span></div><div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Available credit</span><span>{formatCurrency(account.availableCredit,account.currency)}</span></div><div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Due day</span><span>{account.dueDay}</span></div></>}</div></article>;
}
