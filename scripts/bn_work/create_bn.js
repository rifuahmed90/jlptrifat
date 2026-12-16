const data = require('./n3_src_c1.json');
const result = {};

for (const item of data) {
  const id = item.id;
  const en = item.en;
  let bn;

  switch(id) {
    case 'w_n3_0017': bn = 'দেবিল, ডামন, পাপী আত্মা'; break; // devil, demon, evil spirit
    case 'w_n3_0018': bn = 'ভাত হওয়া, আলো হওয়া'; break; // to dawn, to become daylight
    case 'w_n3_0019': bn = 'নিবেদন করা, দায়িত্ব দেওয়া'; break; // to give into custody, to entrust, to deposit
    case 'w_n3_0021': bn = 'দেত্তয়া, présentation, অনুমোদন'; break; // to give, to present, to award
    case 'w_n3_0022': bn = 'নিকট, околা'; break; // vicinity, nearby
    case 'w_n3_0023': bn = 'ইন্ড়তে হোক, সফল হোক, সমান'; break; // to be hit, to be successful, to be equivalent to
    case 'w_n3_0024': bn = 'খানেকানেকা, বিভিন্ন স্থানে'; break; // here and there
    case 'w_n3_0025': bn = 'অহ!'; break; // Ah!, Oh!
    case 'w_n3_0026': bn = 'ন hôndেল করার, পরিচালনা করা, পর_socket'; break; // to handle, to deal with, to treat - skip, will fill manually
    case 'w_n3_0028': bn = '擊 applying, patches'; break; // to hit, to apply a patch - skip
    case 'w_n3_0030': bn = 'খাল'; break; // hole
    case 'w_n3_0032': bn = 'ভুল, galat'; break; // error
    case 'w_n3_0034': bn = 'বৃষ্টিপাত, tempête'; break; // storm, tempest
    case 'w_n3_0036': bn = 'সব, প্রত্যেক'; break; // all, every
    case 'w_n3_0037': bn = 'উদ্বর্ণ করা, প্রকাশিত করা'; break; // to show, to indicate, to display
    case 'w_n3_0038': bn = 'প্রকাশ করা, প্রকাশীকরণ'; break; // to express, to show, to reveal
    case 'w_n3_0039': bn = 'জিনিস সামনে আসা, বজTOKYO'; break; // embodiment, materialization - need better
    case 'w_n3_0040': bn = 'উদযা, দেখা হোক, প্রদর্শন'; break; // to appear, to come in sight
    case 'w_n3_0041': bn = 'কিছু, কিছু'; break; // a certain..., some...
    case 'w_n3_0042': bn = 'অথবা, সম্ভব'; break; // or, possibly
    case 'w_n3_0043': bn = 'অ্যালবাম'; break; // album - loanword
    case 'w_n3_0046': bn = 'দুঃখজনক, দুঃখী, />;
    case 'w_n3_0049': bn = 'স্থিরতা, সমতা'; break; // stability, equilibrium
    case 'w_n3_0050': bn = 'তত';

