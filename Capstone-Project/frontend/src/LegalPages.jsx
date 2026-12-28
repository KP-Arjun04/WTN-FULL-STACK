import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ShieldCheck, ReceiptText, ArrowUpRight } from 'lucide-react';

const supportEmail=import.meta.env.VITE_SUPPORT_EMAIL?.trim();
const operator=import.meta.env.VITE_OPERATOR_NAME?.trim() || 'the Fieldmarket operator';
const pages={
  terms:{
    path:'/terms', title:'Terms of Service', icon:FileText,
    intro:'The rules for using Fieldmarket and buying or selling produce through the marketplace.',
    sections:[
      ['Using the marketplace','Fieldmarket connects farmers with customers, retailers and wholesalers. Create an account to list produce or place an order. Keep your login details private and use accurate account information.'],
      ['Listing produce','Farmers are responsible for accurate descriptions, photos, prices, units and available stock. Only list produce you are entitled to sell. Use claims such as organic only when you can substantiate them.'],
      ['Orders and payments','Buyers should check quantities, prices and delivery details before ordering. Stock is reserved during checkout. Payment options depend on the mode enabled by the operator. Demo payments do not charge money.'],
      ['Delivery and conduct','Farmers update delivery stages in the order workspace. Buyers and sellers must use order information only to fulfil the transaction. Do not misuse accounts, interfere with the service or submit misleading listings.'],
      ['Issues and changes','Report order or listing issues to the marketplace operator. See Orders & Refunds for the current process. The operator should publish updated terms before asking users to accept a new version.']
    ]
  },
  privacy:{
    path:'/privacy', title:'Privacy Notice', icon:ShieldCheck,
    intro:'How information is used when you register, list produce or place an order.',
    sections:[
      ['Information collected','Account registration collects your name, email, role and password. Passwords are stored as hashes. Farm profiles can include a bio. Listings may include photos, prices and stock. Orders include items, delivery addresses, payment status and order references.'],
      ['How it is used','Account information supports sign-in and role access. Listing and order information is used to display produce, reserve stock, fulfil purchases, track delivery and produce sales reports. Email notifications use your registered email when the operator enables SMTP.'],
      ['Who receives information','Public listings show the grower name and listing details. The relevant farmer can see order and delivery details needed for fulfilment. When live payments are enabled, payment processing involves the configured payment provider. Hosting and email providers may process data to operate the service.'],
      ['Browser storage','Fieldmarket uses browser storage for the sign-in session and saved products. The interface may load fonts from Google Fonts. You can remove locally stored data through your browser settings.'],
      ['Retention and requests','Account and transaction records remain in the marketplace database until managed by the operator. Contact the operator to ask about access, correction, deletion or retention of your information. Available rights depend on applicable law and recordkeeping needs.']
    ]
  },
  refunds:{
    path:'/orders-and-refunds', title:'Orders & Refunds', icon:ReceiptText,
    intro:'What happens to reserved stock, payments and delivery updates.',
    sections:[
      ['Before payment','Checkout reserves stock for up to 20 minutes. An unpaid order can expire and its reservation is released. Check My orders for the latest status.'],
      ['After payment','A confirmed order appears in My orders. The farmer can move it through packing, in transit and delivered. Keep your order reference when reporting an issue.'],
      ['Problems with an order','Contact the marketplace operator if produce is missing, damaged or different from the listing. Include the order reference and a description of the issue so it can be reviewed.'],
      ['Refunds','The app does not currently issue automatic refunds. For a live payment, the operator must review the request and handle any refund through the payment provider. Demo orders do not transfer money.']
    ]
  }
};

export const legalLinks=Object.entries(pages).map(([key,page])=>({key,path:page.path,title:page.title}));

export function LegalPage({page}) {
  const current=pages[page];
  if(!current) return null;
  const Icon=current.icon;
  return <main className="legal-page">
    <div className="legal-heading"><div className="eyebrow"><span className="eyebrow-line"/> MARKETPLACE POLICIES</div>
      <h1>{current.title}</h1><p>{current.intro}</p><span className="legal-version"><Icon size={15}/> Version 1.0</span></div>
    <div className="legal-layout">
      <nav className="legal-nav" aria-label="Marketplace policies">
        {legalLinks.map(link=><Link key={link.key} to={link.path} aria-current={page===link.key?'page':undefined}>{link.title}<ArrowUpRight size={14}/></Link>)}
      </nav>
      <article className="legal-article">
        {current.sections.map(([title,body],index)=><section key={title}><span className="legal-number">{String(index+1).padStart(2,'0')}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}
        <section><span className="legal-number">···</span><div><h2>Contact</h2><p>For questions, contact {operator}{supportEmail?<> at <a href={'mailto:'+supportEmail}>{supportEmail}</a></>:<> through the channel that provided this marketplace</>}.</p></div></section>
      </article>
    </div>
  </main>;
}
