'use strict';
/* رخ و راز: قصه‌ی پیش از تست. صفحه‌ی اول فقط آینه‌ی بخارگرفته است؛ با کمی اسکرول، همان‌جا سه قدم روتین می‌آید.
   هر قدم با ضربه روی فیلمِ گردش باز می‌شود، آینه صاف‌تر می‌شود و شب صبح می‌شود. بلافاصله بعدش: قبل و بعد مشتری‌ها،
   فیلم و صدایشان، حرف دکتر، نشان‌های پشت بسته؛ و از همین‌جا به بعد، دکمه‌ای که همیشه هست و تست را باز می‌کند.
   عکس‌ها، فیلم‌ها و صداها مال آدم‌های واقعی‌اند (اجازه‌ی انتشارِ چهره از خودشان، به گفته‌ی امیر، ۹ دی ۱۴۰۵)؛ فقط قاب‌بندی شده‌اند، پوست دست نخورده. */
const GAM = [ // سه قدم: هر کدام دکمه‌ای دارد که خودش فیلم است؛ با ضربه باز می‌شود و موشنش (harekat.js) رویش می‌آید
  {f: 'shostan', k: 'قدم اول از سه', h: ['شب، روزت رو', 'از صورتت بشور.'], b: 'بزن روش، بشور', p: 'کرم رو باید روی پوست تمیز بزنی.'},
  {f: 'ab', k: 'قدم دوم از سه', h: ['پوست تشنه،', 'زود خسته می‌شه.'], b: 'بزن روش، آبش بده', p: 'بعد از شستن، آبش رو بهش برگردون.'},
  {f: 'aftab', k: 'قدم سوم از سه', h: ['لک، بیشترش', 'کار آفتابه.'], b: 'بزن روش، ضدآفتاب بزن', p: 'هر روز بزن، حتی وقتی هوا ابریه.'},
], MEH = [.88, .58, .30, 0]; // بخارِ آینه بعد از هر قدم
const ALBUM = ['از آلبوم مشتری‌های نفیس'], NAT = [ // t: چی عوض شده، d: مدت، m: محصول‌ها؛ فقط همان که کنار عکسِ مشتری نوشته شده بود. z: موشن؛ noghte: دایره‌ها، j: [x, y, پهنا, بلندی]؛ khat: روی خودِ چین، j: منحنی [آغاز، خم، پایان]؛ nur: فقط نور؛ s: عکس‌هایی که شکلشان فرق دارد (عرض به بلندی)
  {k: 'ghermezi', t: 'کدری و خط خنده', d: 'دو دوره', m: ['میسلار', 'فوم', 'کرم ضدقرمزی', 'سرم طلا', 'میموزا', 'بالم مرطوب‌کننده', 'آبرسان', 'پودر کلاژن', 'قطره‌ی سیلیس', 'دور چشم بلک‌بری'], z: 'khat', j: [[.35, .6, .29, .69, .285, .82], [.69, .55, .77, .64, .8, .76]]},
  {k: 'joosh', t: 'جوش', q: 'خودم باورم نمی‌شه', m: ALBUM, z: 'noghte', j: [[.35, .62, .17, .20]]},
  {k: 'lak', t: 'لک', m: ['سرم ویتامین سی', 'سرم روشن‌کننده', 'سرم آبرسان', 'پودر کلاژن', 'قطره‌ی سیلیس', 'دتاکس', 'روتین روزانه'], z: 'noghte', j: [[.19, .60, .14, .11], [.86, .58, .09, .10]]},
  {k: 'chale', t: 'جای جوش', m: ALBUM, z: 'noghte', j: [[.46, .66, .24, .15]]},
  {k: 'charmah', t: 'چین و چروک', d: '۴ ماه', m: ['روتین روزانه', 'فوق آبرسان', 'کرم ضدچروک بلک‌بری', 'کلاژن الن بیوتی'], z: 'khat', j: [[.37, .6, .29, .7, .25, .86], [.69, .6, .77, .7, .8, .86], [.7, .49, .82, .53, .92, .47]]},
  {k: 'mard', t: 'خط پیشونی', m: ['سرم طلا', 'پودر کلاژن', 'روتین پوستی'], z: 'khat', j: [[.27, .215, .46, .185, .65, .215], [.27, .25, .46, .222, .65, .25], [.29, .285, .46, .262, .63, .285]]},
  {k: 'kolah', t: 'جوش گونه', m: ['ژل', 'فوم پوست چرب', 'ژل کرم', 'میسلار', 'تونر', 'نیاسینامید', 'دتاکس کبد'], z: 'noghte', j: [[.62, .70, .13, .16]], s: 1},
  {k: 'tala', t: 'چین دور چشم', m: ['سرم طلای بلک‌بری'], z: 'khat', j: [[.53, .21, .51, .28, .55, .36], [.79, .5, .87, .55, .94, .5], [.09, .5, .17, .55, .3, .53]]},
  {k: 'dosal', t: 'شادابی', d: '۱۴۰۱ تا ۱۴۰۳', m: ['فوم', 'ژل آبرسان', 'ضدآفتاب', 'دور چشم بلک‌بری', 'سرم جلبک بلک‌بری', 'پودر کلاژن'], z: 'nur', j: []},
  {k: 'mishi', t: 'زیر چشم', m: ['سرم طلای ۲۴ عیار', 'پودر کلاژن', 'قطره‌ی سیلیس', 'آبرسان'], z: 'khat', j: [[.1, .465, .24, .535, .38, .475], [.62, .475, .76, .535, .9, .46]]},
  {k: 'dokhtar', t: 'جوش و زبری', m: ALBUM, z: 'noghte', j: [[.24, .62, .17, .20]]},
  {k: 'doorcheshm', t: 'تیرگی زیر چشم', m: ['فوق آبرسان بلک‌بری', 'دور چشم بلک‌بری'], z: 'khat', j: [[.09, .42, .24, .51, .37, .43], [.63, .43, .77, .51, .91, .42]], s: .786},
  {k: 'mamani', t: 'خط اخم و پیشونی', m: ['پودر کلاژن', 'قطره‌ی سیلیس', 'آبرسان', 'ژل شستشو'], z: 'khat', j: [[.3, .135, .54, .115, .8, .14], [.56, .17, .55, .27, .565, .36], [.62, .17, .64, .26, .61, .35]]},
  {k: 'mojri', t: 'پوست ناصاف', m: ['تونر', 'میسلار', 'فوم', 'ژل آبرسان', 'امگا', 'بمب آبرسان بلک‌بری', 'سرم طلای بلک‌بری'], z: 'noghte', j: [[.36, .56, .17, .20]], s: .91},
  {k: 'pishooni', t: 'کدری', m: ['پاکسازی', 'روتین روزانه', 'فوق آبرسان', 'سرم ویتامین سی'], z: 'nur', j: []},
  {k: 'abroo', t: 'لک‌های ریز', m: ['پک ضد لک', 'روتین روشن‌کننده'], z: 'noghte', j: [[.80, .56, .15, .10], [.16, .58, .11, .10]]},
  {k: 'roosari', t: 'دور چشم', m: ['سرم طلای بلک‌بری', 'آبرسان طلای بلک‌بری'], z: 'khat', j: [[.11, .42, .23, .505, .36, .43], [.62, .43, .77, .505, .9, .42]]},
  {k: 'goone', t: 'تیرگی گونه', m: ['روتین پوست چرب', 'سرم نیاسینامید', 'سرم آلفا آربوتین', 'پک پاکسازی'], z: 'nur', j: []},
  {k: 'nimrokh', t: 'لک و قرمزی گونه', m: ALBUM, z: 'noghte', j: [[.24, .64, .15, .13]]},
  {k: 'chador', t: 'خط زیر چشم', m: ALBUM, z: 'khat', j: [[.24, .35, .45, .44, .64, .38], [.29, .44, .42, .49, .56, .465]]},
], AVAL = 4;
const FILM = { // فیلم‌های واقعی؛ w: جمله‌ها، هر تکه با ثانیه‌ی پایانش. نوشته‌ها و نشان فروشنده‌ها بیرون از قاب مانده
  sarma: {n: 'از سرمای روسیه', s: 'با بالم مرطوب‌کننده‌ی پوست حساس', w: [[['خوب بود', 1.16], ['تو این سرما،', 1.92], ['خوب پوستمو', 3.42], ['چرب نگه می‌داره.', 4.4]], [['الان برف می‌زنه تو صورتم،', 6.36], ['اصلاً پوستم شفافه،', 7.74], ['خیلی قشنگه.', 8.9]], [['هوای منفی پنج،', 10.75], ['منفی ده،', 11.6]], [['چیزی برای من نیست', 12.75], ['در برابر این کرم.', 14.6]]]},
  doktor: {n: 'دکتر سامیه موحد', s: 'متخصص پوست و مو؛ درباره‌ی قطره‌ی الن بیوتی', w: [[['من به شخصه', 3.6], ['توی بیماران و اطرافیانم', 5.1]], [['فیدبک', 5.65], ['بسیار،', 6.57], ['بسیار،', 7.23], ['بسیار', 7.83], ['مثبت خوبی گرفتم.', 9.36]], [['کلاژن', 10.3], ['افزایش استحکام', 11.84], ['بافت همبند رو می‌ده.', 13.1]]]},
  klinik: {n: 'در کلینیک زیبایی', s: 'سرم طلا و آبرسان طلای بلک‌بری', w: [[['برای پوست عزیزمون', 1.4], ['از بلک‌بری،', 2]], [['لاین جوان‌ساز و', 3.5], ['سرم طلا رو', 4.6], ['انتخاب کردیم.', 5.7]], [['از آبرسان', 6.9], ['فوق قوی', 7.9], ['طلای بلک‌بری', 9.55], ['استفاده می‌کنیم؛', 11.1]], [['طلای ۲۴ عیار داره.', 15]]]},
};
const SEDA = [ // w: تکه‌های حرف و ثانیه‌ی پایانشان؛ b: بلندی صدا، برای خط موج. اسم فروشنده‌ها بریده شده
  {m: 'سرم آلفا آربوتین و ضدآفتاب', d: 14.75, b: '16887534455443573459115648215292674574311696', w: [['خیلی راضی هستم،', 1.54], ['دو هفته استفاده می‌کنم،', 3.2], ['صورتم روشن‌تر شده،', 5.24], ['خیلی خوب شده،', 6.54], ['همه بهم می‌گن.', 8.54], ['و اینکه ضدآفتاب خیلی خوبه،', 12.38], ['سبکه،', 13.14], ['واقعاً راضی‌ام.', 14.75]]},
  {m: 'ضدآفتاب و موس صورت', d: 8.6, b: '29797685771166766613987776469799592164537465', w: [['از وقتی با محصولات شما آشنا شدم', 1.96], ['پوستم خیلی بهتر شده،', 3.44], ['کرم ضدآفتابی که استفاده می‌کنم', 5.88], ['و موس صورت، خیلی سبکه رو صورتم.', 8.6]]},
  {m: 'درباره‌ی بوی کرمش', d: 5.5, b: '43867561472455744765771111878666752969893116', w: [['این‌قدر بوی خوبی داره کرمم', 2.78], ['که آدم می‌خواد بخوردش!', 5.5]]},
];
const NESHAN = [ // x,y: جای نشان روی عکسِ پشت بسته؛ z: چند برابر نزدیک شویم
  {x: .28, y: .585, z: 2.1, t: 'نشان سازمان غذا و دارو', p: 'کنارش نوشته IFDA؛ یعنی همین سازمان.'},
  {x: .5, y: .12, z: 1.1, t: 'پروانه‌ی <bdi>۲۹۶۵۲۷۶۴۰۲</bdi>', p: 'شماره‌ی تأسیس و بهره‌برداری کارخونه‌ای که می‌سازدش.'},
  {x: .667, y: .585, z: 2, t: '<bdi>DNW</bdi>، ایزوی <bdi>9001:2015</bdi>', p: '۹۰۰۱ استاندارد جهانی مدیریت کیفیته؛ نشانش روی بسته چاپ شده.'},
  {x: .45, y: .585, z: 2.3, t: '<bdi>12M</bdi>', p: 'یعنی بعد از باز کردن، تا ۱۲ ماه مصرفش کن.'},
];
const GUIDE = [
  ['پوستم حساسه، چی کار کنم؟', 'هر محصول تازه رو اول روی یه تکه از پوست بازوت امتحان کن. سوخت یا قرمز شد، دیگه نزن.'],
  ['باردارم یا شیر می‌دم.', 'قبل از شروع هر محصول، از پزشکت بپرس. توی تست هم همین رو بگو تا محصول مخصوص پیشنهاد نشه.'],
  ['کی باید برم پیش پزشک پوست؟', 'خالی که شکل یا رنگش عوض شده، زخمی که خوب نمی‌شه، یا جوش‌های عمیق و دردناک. این صفحه جای پزشک رو نمی‌گیره.'],
  ['کد اصالت رو کجا بزنم؟', 'اگه روی جعبه برچسب اصالت بود، کدش رو توی ttac.ir بزن؛ سایت خود سازمان غذا و دارو.'],
  ['کدوم رو اول بزنم؟', 'شستن، تونر، سرم، کرم. صبح‌ها آخرش ضدآفتاب.'],
  ['این عکس و فیلم‌ها واقعی‌ان؟', 'عکس‌ها، صداها و حرف دکتر و کلینیک مال آدم‌های واقعیه؛ فقط کوتاه و قاب‌بندی شده. خانمِ جلوی آینه با کامپیوتر ساخته شده.'],
];
/* گوینده: برای پاک کردن بخار و هر سه قدم یک جمله؛ همان که روی صفحه نوشته شده. یک پخش‌کننده برای همه، چون آیفون فقط همانی را که با ضربه باز شده آزاد می‌گذارد. جمله‌ها از اول می‌آیند تا با ضربه همان لحظه شروع شوند */
const voice = new Audio(), LINE = [0, 1, 2, 3, 4, 5].map(i => `sound/gooya-${i}.mp3`); let line = 0, over = null;
(async () => { for (const [i, u] of LINE.entries()) try { const r = await fetch(u); if (r.ok) LINE[i] = URL.createObjectURL(await r.blob()) } catch {} })();
const fin = whole => { const f = over; over = null; f?.(whole) }, unsay = () => { line++; fin(false); if (voice.paused) return; voice.pause(); Sound.duck(false) };
/* وقتی جمله واقعاً شروع شد true می‌دهد؛ اگر نرسید false، و دیگر دیرتر گفته نمی‌شود. end(true) یعنی تا آخر گفته شد، end(false) یعنی قطع شد */
const say = (i, end) => new Promise(ok => {
  if (!Sound.on) return ok(false); fin(false); const my = ++line, no = () => { clearTimeout(late); ok(false); if (my === line) { unsay(); Sound.duck(false) } }, late = setTimeout(no, 2500); over = end;
  voice.onplaying = () => { if (my === line) { clearTimeout(late); ok(true) } }; voice.onended = () => { if (my === line) { Sound.duck(false); fin(true) } }; voice.src = LINE[i]; Sound.duck(true); voice.play().catch(no);
});
let pose = () => {}, hush = () => {}, storyY = 0, whole = false, gam = 0; // pose: آینه برای جای فعلی اسکرول؛ hush: صداها ساکت؛ whole: هر بیست تا عکس باز شده؛ gam: چند قدم انجام شده
function start(fresh) {
  const me = token, svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, one = (n, i) => `<button type="button" data-n="${i}" aria-label="${n.t}" aria-pressed="false" style="--i:${Math.max(0, i - AVAL)}"><i data-src="img/nat/${n.k}-bad.webp"></i><i data-src="img/nat/${n.k}-ghabl.webp"></i></button>`;
  const DOWN = 'M5 9l7 7 7-7', FINGER = 'M9 12V5.500a1.750 1.750 0 0 1 3.500 0V11m0-1a1.600 1.600 0 0 1 3.200 0v1.500m0-.5a1.500 1.500 0 0 1 3 0V15c0 3.500-2 6-5.500 6-2.500 0-4-1-5.200-3L5.300 14.300a1.500 1.500 0 0 1 2.400-1.700L9 14', SPEAK = 'M5 10v4h3l4 4V6l-4 4zM15.500 9.500a4 4 0 0 1 0 5M18 7a7.500 7.500 0 0 1 0 10';
  const film = (k, ratio) => `<figure class="film up ${k}" data-k="${k}"><div class="qab" style="aspect-ratio:${ratio}"><video data-f="${k}" muted loop playsinline preload="none" poster="film/${k}.webp" aria-label="فیلم: ${FILM[k].n}"></video></div><canvas aria-hidden="true"></canvas><p class="gap">${calm ? FILM[k].w.flat().map(w => w[0]).join(' ') : ''}</p><figcaption><b>${FILM[k].n}</b><small>${FILM[k].s}</small></figcaption><button type="button" class="seda" aria-pressed="false">${svg(SPEAK)}<span>با صدا ببین</span></button></figure>`;
  app.innerHTML = `<div class="story">
  <section class="pin"><div class="scene mirror"><h1 class="unseen">رخ و راز</h1><div class="gamf" aria-hidden="true">${GAM.map(g => `<video data-g="${g.f}" muted loop playsinline preload="none" poster="film/${g.f}.webp"></video>`).join('')}</div><canvas class="mo" aria-hidden="true"></canvas><span class="hand" aria-hidden="true"></span>
    <div class="low yek"><h2 class="big">آخرین بار کی واقعاً <b>پوستت رو دیدی؟</b></h2><p class="cue a">${svg(FINGER)}<span>با انگشتت بخار رو پاک کن</span></p><button type="button" class="cue b"><span>بعد بیا پایین</span>${svg(DOWN)}</button></div>
    <button type="button" class="lens"><i></i><i></i><span></span></button>
    <div class="low do" aria-live="polite"><p class="kicker"></p><h2 class="big"></h2><p class="why"></p><button type="button" class="cue b">${svg(DOWN)}<span>بیا پایین، نتیجه‌ش رو ببین</span></button></div></div></section>
  <div class="solid">
    <section class="sec"><h2 class="big up">قبل و بعد، <b>از خود مشتری‌ها</b></h2>
      <div class="ba up" style="--p:50%"><img class="bad" alt="" draggable="false"><img class="ghabl" alt="" draggable="false"><canvas aria-hidden="true"></canvas><span class="lab r">قبل</span><span class="lab l">بعد</span><div class="knob" role="slider" tabindex="0" aria-label="خط بین قبل و بعد" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span>${svg('M9 7l-5 5 5 5M15 7l5 5-5 5')}</span></div></div>
      <p class="hint">فلش رو چپ و راست کن، قبل و بعد رو ببین</p>
      <div class="cap"></div>
      <div class="five">${(whole ? NAT : NAT.slice(0, AVAL)).map(one).join('')}${whole ? '' : `<button type="button" class="bish">بیشتر ببین</button>`}</div>
      <p class="small">عکس‌ها رو خودشون با گوشی گرفتن؛ نورشون یکی نیست و نتیجه‌ی هر پوست فرق می‌کنه.</p>
      <div class="film vit up"><div class="qab"><span><img data-src="img/nat/vc2-ghabl.webp" alt="یک طرف صورت، قبل"><img class="v" data-src="img/nat/vc2-bad.webp" alt="یک طرف صورت، بعد"></span><span><img data-src="img/nat/vc1-ghabl.webp" alt="طرف دیگر صورت، قبل"><img class="v" data-src="img/nat/vc1-bad.webp" alt="طرف دیگر صورت، بعد"></span><canvas aria-hidden="true"></canvas><em>قبل</em></div><div class="zir"><b>یه صورت، از دو طرف</b><small>با سرم ویتامین سی بلک‌بری</small></div></div></section>
    <section class="sec"><h2 class="big up">از زبون <b>خودشون</b></h2>${film('sarma', '1/.94')}<ul class="voices">${SEDA.map((s, i) => `<li class="up"><button type="button" class="play" aria-label="پخش صدای مشتری: ${s.m}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.500v13l11-6.500z"/><path class="b" d="M8.500 6v12M15.500 6v12"/></svg></button><div><div class="wave" aria-hidden="true">${[...s.b].map(h => `<i style="--h:${h}"></i>`).join('')}</div><p>«${s.w.map(w => `<span>${w[0]}</span>`).join(' ')}»</p><small>${s.m}</small></div></li>`).join('')}</ul></section>
    <section class="sec"><h2 class="big up">از زبون <b>متخصص‌ها</b></h2>${film('doktor', '468/364')}${film('klinik', '360/436')}</section>
    <section class="sec"><h2 class="big up">از کجا بدونی <b>اصله؟</b></h2><p class="up">بسته رو برگردون و بخون. این، پشتِ بالم پوست حساسه.</p>
      <div class="pack up"><img data-src="img/posht.webp" alt="پشت بسته‌ی بالم مرطوب‌کننده‌ی ام‌ان‌دی: پروانه، نشان سازمان غذا و دارو، DNW و بارکد" draggable="false"></div>
      <div class="marks">${NESHAN.map((n, i) => `<button type="button" class="row" aria-pressed="false" data-n="${i}"><span>${n.t}</span></button>`).join('')}</div><p class="tellm" aria-live="polite"></p><p class="small">روی شیشه‌ی سرم‌های بلک‌بری، «کد ثبت فرآورده» نوشته شده.</p>
      <div class="plomb up"><video data-f="plomb" muted loop playsinline preload="none" poster="film/plomb.webp" aria-label="باز کردن پلمب ظرف کرم"></video><h3>پلمبش رو <b>خودت</b> باز می‌کنی.</h3></div>
      <div class="gov up"><button type="button" aria-label="گواهینامه رو بزرگ ببین"><img data-src="img/govahi.webp" alt="گواهینامه‌ی اهتمام به کیفیت، جایزه‌ی ملی کیفیت ایران" draggable="false"></button><h3>گواهینامه‌ی <b>اهتمام به کیفیت</b></h3><p>هجدهمین جایزه‌ی ملی کیفیت ایران، آبان ۱۴۰۳؛ به اسم شرکت خورشید فناوران نفیس، سازنده‌ی همین محصول‌ها.</p></div>
      <div class="gov loh up"><img data-src="img/loh.webp" alt="لوح تقدیر واحد نمونه‌ی تولیدی و تندیس جشنواره‌ی امتنان استان البرز" draggable="false"><h3>واحد نمونه‌ی <b>تولیدی البرز</b></h3><p>لوح و تندیس اداره‌ی کار البرز برای همین کارخونه، سال ۱۴۰۳. سال ۱۳۹۸ هم تندیس تولیدکننده‌ی برتر استان رو گرفت.</p></div>
      <div class="plomb kar up"><video data-f="karkhane" muted loop playsinline preload="none" poster="film/karkhane.webp" aria-label="فیلم کارخونه‌ی خورشید فناوران نفیس"></video><h3>این هم <b>خود کارخونه.</b></h3><p>خورشید فناوران نفیس، اشتهارد البرز؛ از آزمایشگاه تا بسته‌بندی.</p></div></section>
    ${typeof hameHtml === 'function' ? hameHtml() : ''}
    <section class="sec help"><h2 class="big up">سؤال‌هایی که <b>همه می‌پرسن</b></h2>${GUIDE.map(g => `<details name="help"><summary>${g[0]}${svg(DOWN)}</summary><p>${g[1]}</p></details>`).join('')}</section>
  </div>
  <section class="scene mirror last"><div class="low"><h2 class="big">حالا نوبتِ <b>پوست توئه.</b></h2><p>چند سؤال کوتاه؛ آخرش برنامه‌ی صبح و شبت، به اسم خودت.</p></div></section></div>
  <div class="dock"><button type="button" class="main">می‌خوام پوستم رو بشناسم</button><p>${fa(Q.length)} سؤال کوتاه، رایگان</p></div>`;
  const pin = $('.pin'), mir = $('.pin .mirror'), end = $('.last'), endLow = end.querySelector('.low'), solid = $('.solid'), dock = $('.dock'), ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, mid = (a, b, k) => a + (b - a) * k;
  let said = false, wrote = false, leave = false, touched = false, dar = false, zone = '';
  const name = ms => { wrote = true; Ayne.write('رخ و راز', {y: .325, ms, wide: .70, size: 130}) };

  /* بخار و روشنیِ آینه: آرام به حالت تازه می‌رود */
  let fogN = 1, dayN = 0, sj = 0; const sky = (f, d, ms) => { const my = ++sj, f0 = fogN, d0 = dayN, t0 = performance.now(); paint(d > .5 ? 'sobh' : 'shab'); if (calm || !ms) { fogN = f; dayN = d; return Ayne.mist(f, d) } const s = t => { if (my !== sj || leave || me !== token || zone !== 'sar') return; const k = ease(0, 1, (t - t0) / ms); fogN = mid(f0, f, k); dayN = mid(d0, d, k); Ayne.mist(fogN, dayN); if (k < 1) requestAnimationFrame(s) }; requestAnimationFrame(s) };
  const air = ms => { Ayne.film(dar && gam > 2 ? 'roshan' : 'negah'); dar ? sky(MEH[gam], gam > 2 ? 1 : 0, ms) : sky(1, 0, ms) };

  /* ---- سه قدم: دکمه خودِ فیلم است؛ ضربه بازش می‌کند ---- */
  const lens = $('.lens'), low = $('.low.do'), mo = $('.mo'), vg = $$('.gamf video'); let baz = false, skip = null, stop = null;
  const roll = () => { Ayne.still(dar && gam < 3 && zone === 'sar'); /* دو فیلم با هم گوشی را کند می‌کند: وقتی فیلمِ قدم می‌رود، آینه‌ی پشتش می‌ایستد */ vg.forEach((v, i) => { const on = dar && i === gam && zone === 'sar'; v.classList.toggle('on', on || baz && i === gam); if (on || i === gam && !dar && touched) { if (!v.src) { v.src = `film/${v.dataset.g}.mp4`; v.preload = 'auto' } } if (on && !calm) v.play().catch(() => {}); else v.pause() }) };
  const draw = () => { const g = GAM[gam], [k, h, p] = low.children; mir.classList.toggle('tamam', !g); if (g) { k.textContent = g.k; h.innerHTML = `${g.h[0]} <b>${g.h[1]}</b>`; p.textContent = g.p; lens.querySelector('span').textContent = g.b; lens.setAttribute('aria-label', g.b); if (vg[gam + 1]) new Image().src = `film/${GAM[gam + 1].f}.webp` } else { k.textContent = 'شب بشور، آبش بده، صبح ضدآفتاب'; h.innerHTML = 'همین سه قدم، <b>هر روز.</b>'; Ayne.coming('roshan') } roll() };
  const tap = async () => {
    if (baz) return voice.paused && skip?.(); /* وسط جمله، ضربه‌ی دوم قطعش نمی‌کند */ const g = GAM[gam]; if (!g || !dar || busy) return; baz = true; let told; const cut = new Promise(r => { skip = () => r('cut') }), end = new Promise(r => { told = r });
    const rest = voice.paused ? 0 : voice.duration - voice.currentTime; if (rest > 0 && rest < 1.2) await nap(rest * 1000 + 80); hush(); Sound.ting(gam); const go = say(gam + 2, told); try { navigator.vibrate?.(8) } catch {} mir.classList.add('baz'); if (gam === 2) nap(900).then(() => baz && me === token && zone === 'sar' && sky(.06, 1, 900));
    const heard = await Promise.race([go, cut]);
    if (heard !== 'cut' && me === token && !leave) { // موشن با ساعتِ خودِ صدا می‌رود و قدم با آخرِ جمله تمام می‌شود، نه با زمانِ ثابت
      const T = heard ? voice.duration + .4 : 4.5; let t0 = performance.now(); const clock = () => { const t = (performance.now() - t0) / 1000, v = voice.currentTime; if (!heard || voice.paused || Math.abs(v - t) < .12) return t; t0 += (t - v) * 1000; return v };
      if (!calm) stop = Harekat.play(mo, g.f, clock, {low: low.offsetTop, T}); await Promise.race([heard ? end.then(() => nap(400)) : nap(T * 1000, 2600), cut, nap(T * 1000 + 4000, T * 1000 + 4000)]);
    }
    stop?.(); stop = skip = null; unsay(); if (me !== token || leave) return;
    mir.classList.add('ja'); await nap(300, 0); gam++; baz = false; mir.classList.remove('baz'); draw(); air(700); if (gam > 2 && zone === 'sar') say(5); await nap(60); mir.classList.remove('ja');
  };
  lens.addEventListener('click', tap); const slide = y => scrollTo({top: y, behavior: calm ? 'auto' : 'smooth'});
  const payin = () => { said = true; slide(mir.offsetHeight * .2) }; $('.yek .b').addEventListener('click', payin); $('.do .b').addEventListener('click', () => slide(solid.offsetTop - 40)); mir.addEventListener('click', e => { if (baz && voice.paused && !e.target.closest('button')) skip?.() });

  /* اسکرول، دستِ خود آدم است: هیچ‌جا قفل نمی‌شود؛ کمی پایین‌تر، همان‌جا قدم اول می‌آید */
  pose = () => {
    if (leave || me !== token) return; storyY = scrollY; const H = mir.offsetHeight, s = solid.getBoundingClientRect(), view = innerHeight, hid = s.top <= 0 && s.bottom >= view, z = hid ? 'solid' : s.top <= 0 ? 'akhar' : 'sar', first = z !== zone; zone = z; Ayne.sleep(hid); dock.classList.toggle('on', s.top < view * .55); if (first && z !== 'sar') { roll(); if (baz) { skip?.(); unsay() } }
    if (hid) return paint('sobh');
    if (z === 'akhar') { const k = Math.min(1, Math.max(0, 1 - s.bottom / view)); fogN = .85 * (1 - ease(.25, .95, k)); dayN = 1; if (first) { Ayne.film('roshan'); paint('sobh') } Ayne.mist(fogN, 1); endLow.style.opacity = ease(.45, .85, k); return }
    mir.style.opacity = 1 - ease(.05, .34, 1 - pin.getBoundingClientRect().bottom / H); const d = scrollY > H * (dar ? .07 : .12); if (d !== dar || first) { const was = dar; dar = d; mir.classList.toggle('dar', d); air(d !== was ? 700 : 0); roll(); if (!d && baz) skip?.(); if (d && wrote) { wrote = false; Ayne.heal(600) } else if (!d && !wrote && was) name(900) }
  };
  draw(); Ayne.blank(); Ayne.look('aram', 0); Ayne.set('shab', [], {ms: 0}).catch(() => {}).then(() => me === token && pose());
  /* نوشته‌هایی که خودشان عوض می‌شوند، از اول به اندازه‌ی بلندترینشان جا دارند؛ آیفون لنگرِ اسکرول ندارد و هر تغییرِ قد، صفحه را زیر دست می‌پراند */
  const zir = n => { const more = n.m.length - 4; return `<b>${n.t}</b><p>${[n.d && `<span class="zaman">${n.d}</span>`, n.q && `<span class="zaman">«${n.q}»</span>`, ...n.m.slice(0, 4).map(x => `<span>${x}</span>`), more > 0 && `<span>و ${fa(more)} محصول دیگه</span>`].filter(Boolean).join('')}</p>` };
  const room = (el, all) => { const c = el.cloneNode(); c.removeAttribute('aria-live'); c.style.cssText = `position:absolute;visibility:hidden;min-height:0;width:${el.offsetWidth}px`; el.after(c); let h = 0; for (const x of all) { c.innerHTML = x; h = Math.max(h, Math.ceil(c.getBoundingClientRect().height)) } c.remove(); el.style.minHeight = h + 'px' };
  let wide = 0; const settle = () => { const el = $('.cap'); if (!el) return; wide = el.offsetWidth; room(el, NAT.map(zir)); room($('.tellm'), NESHAN.map(n => n.p)); $$('.film .gap').forEach(g => room(g, FILM[g.closest('.film').dataset.k].w.map(l => l.map(x => `<span class="now">${x[0]}</span>`).join(' ')))) };
  settle(); document.fonts.ready.then(settle); new ResizeObserver(() => { if ($('.cap')?.offsetWidth !== wide) settle() }).observe($('.cap'));

  if (!fresh && storyY) { wrote = false; scrollTo(0, storyY); pose() } else { wrote = true; pose(); nap(fresh ? 300 : 700).then(() => me === token && scrollY < 40 && name(2200)); nap(4600).then(() => guide(() => me === token && !touched && !leave && scrollY < 40, .43)) }
  /* صفحه‌ی اول قفل است: انگشت روی بخار فقط پاک می‌کند و صفحه را نمی‌برد. رو به بالا کشیدن از روی نوشته‌ها، یا یک کشیدنِ صاف و تند (یا وقتی بخار پاک شده)، یک‌راست می‌برد به قدم اول */
  let pull = null; mir.addEventListener('pointerdown', e => { pull = dar || e.button ? null : {x: e.clientX, y: e.clientY, t: e.timeStamp, way: 0, at: [e.clientX, e.clientY], low: e.clientY > $('.yek').getBoundingClientRect().top - 14} });
  mir.addEventListener('pointermove', e => { if (!pull) return; const up = pull.y - e.clientY; pull.way += Math.hypot(e.clientX - pull.at[0], e.clientY - pull.at[1]); pull.at = [e.clientX, e.clientY]; if (pull.low && up > 26 && up > Math.abs(e.clientX - pull.x)) { pull = null; payin() } });
  mir.addEventListener('pointerup', e => { if (!pull) return; const up = pull.y - e.clientY, side = Math.abs(e.clientX - pull.x); if (up > 60 && side < up * .6 && pull.way < Math.hypot(up, side) * 1.25 && (e.timeStamp - pull.t < 300 || Ayne.wiped > .3)) payin(); pull = null }); mir.addEventListener('pointercancel', () => { pull = null });
  finger(mir, () => { if (touched) return; touched = true; mir.classList.add('pak'); roll() }); finger(end); mir.addEventListener('pointerup', e => { if (said || !touched || dar || e.target.closest('button')) return; said = true; say(0, whole => whole && !dar && say(1)) });

  /* ---- قبل و بعد: جای مشکل نشان داده می‌شود، خط از رویش رد می‌شود؛ تا دست نزده‌ای خودش می‌رود سراغ بعدی ---- */
  const ba = $('.ba'), knob = $('.knob'), [bad, ghabl] = [$('.bad'), $('.ghabl')], cap = $('.cap'), five = $('.five'); let p = 50, hold = false, play = 0, which = 0, his = false, seen = false, pace = 0, off = null, alpha = 1, turn = 0;
  const put = v => { v = Math.min(98, Math.max(2, v)); pace = Math.min(8, pace + Math.abs(v - p)); p = v; ba.style.setProperty('--p', p + '%'); knob.setAttribute('aria-valuenow', Math.round(p)); knob.setAttribute('aria-valuetext', p > 60 ? 'بیشترش بعد' : p < 40 ? 'بیشترش قبل' : 'نصف‌نصف'); $('.lab.l').style.opacity = ease(10, 26, p); $('.lab.r').style.opacity = 1 - ease(74, 90, p) };
  const swing = (path, ms) => { const my = ++play; if (calm) return put(path.at(-1)); const t0 = performance.now(), from = [p, ...path], f = t => { if (my !== play || !ba.isConnected) return; const k = Math.min(1, (t - t0) / ms) * path.length, i = Math.min(path.length - 1, Math.floor(k)); put(mid(from[i], from[i + 1], ease(0, 1, k - i))); if (k < path.length) requestAnimationFrame(f) }; requestAnimationFrame(f) };
  const quiet = () => { his = true; clearTimeout(turn); alpha = 0 }; // دست خودش است؛ موشن کنار می‌رود
  const show = () => { clearTimeout(turn); off?.(); if (calm || !seen) return; const n = NAT[which], r = n.s || .76, b = ba.clientWidth / ba.clientHeight; alpha = 1; put(2); off = Harekat.play(ba.querySelector('canvas'), 'nat', null, {n, p: () => p, a: () => alpha, v: () => pace *= .86, sx: Math.max(1, r / b), sy: Math.max(1, b / r)}); const my = ++play; turn = setTimeout(() => { if (my !== play || !ba.isConnected) return; swing([98], 1900); turn = setTimeout(() => { if (!ba.isConnected || hold) return; swing([50], 900); if (!his) turn = setTimeout(() => ba.isConnected && !his && pick((which + 1) % (whole ? NAT.length : AVAL)), 2600) }, 3100) }, 1500) };
  const pick = i => { which = i; const n = NAT[i]; for (const [im, k, w] of [[bad, 'bad', 'بعد'], [ghabl, 'ghabl', 'قبل']]) { im.src = `img/nat/${n.k}-${k}.webp`; im.alt = `${n.t}، ${w}` } cap.innerHTML = zir(n); cap.querySelectorAll('span').forEach((s, j) => s.style.setProperty('--i', j)); five.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === i)); if (whole) { const x = NAT[(i + 1) % NAT.length].k; for (const k of ['bad', 'ghabl']) new Image().src = `img/nat/${x}-${k}.webp` } show() };
  /* خط فقط با کشیدنِ چپ و راست (یا ضربه) می‌رود؛ انگشتی که دارد صفحه را بالا و پایین می‌برد، به آن دست نمی‌زند */
  let press = null, aim = 0; const spot = e => { const b = ba.getBoundingClientRect(); return (e.clientX - b.left) / b.width * 100 }, chase = my => { if (my !== play || !ba.isConnected) return; put(p + (aim - p) * (calm ? 1 : .42)); if (hold || Math.abs(aim - p) > .3 && aim > 2 && aim < 98) requestAnimationFrame(() => chase(my)) };
  ba.addEventListener('pointerdown', e => { if (!e.button) press = [e.clientX, e.clientY] });
  ba.addEventListener('pointermove', e => { if (!press) return; aim = spot(e); if (hold) return; const dx = Math.abs(e.clientX - press[0]); if (dx < 5 || dx < Math.abs(e.clientY - press[1])) return; hold = true; quiet(); try { ba.setPointerCapture(e.pointerId) } catch {} chase(++play) });
  ba.addEventListener('pointerup', e => { if (press && !hold && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 8) { quiet(); swing([spot(e)], 260) } press = null; hold = false }); ba.addEventListener('pointercancel', () => { press = null; hold = false });
  knob.addEventListener('keydown', e => { const d = {ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100}[e.key]; if (d) { e.preventDefault(); play++; quiet(); put(p + d) } });
  five.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; his = true; if (b.dataset.n) { Sound.ting(+b.dataset.n % 5, .5); pick(+b.dataset.n); const t = ba.getBoundingClientRect().top; if (t < 0) slide(scrollY + t - 70); return } whole = true; b.remove(); five.insertAdjacentHTML('beforeend', NAT.slice(AVAL).map((n, i) => one(n, i + AVAL)).join('')); five.classList.add('all'); five.querySelectorAll('[data-src]').forEach(bring); five.querySelector(`[data-n="${AVAL}"]`).focus({preventScroll: true}) });

  /* ---- ویتامین سی: دو طرف یک صورت؛ موج از بالا رد می‌شود ---- */
  const vit = $('.vit'), vitem = vit.querySelector('em'); let voff = null;
  const wet = (v, k) => { vit.style.setProperty('--v', v * 100 + '%'); const w = v > .5 ? 'بعد' : 'قبل'; if (vitem.textContent !== w) vitem.textContent = w }; if (calm) wet(.5);

  /* ---- صدای مشتری‌ها ---- */
  const li = $$('.voices li'); let au = null, on = -1, raf = 0, loud = null;
  const mark = t => { const s = SEDA[on], q = t / s.d; li[on].querySelectorAll('.wave i').forEach((b, i, l) => b.classList.toggle('on', i / l.length < q)); li[on].querySelectorAll('p span').forEach((n, i) => n.classList.toggle('now', t >= (i ? s.w[i - 1][1] : 0))) };
  hush = () => { unsay(); cancelAnimationFrame(raf); if (loud) { const b = loud.querySelector('.seda'); loud.querySelector('video').muted = true; b.setAttribute('aria-pressed', false); b.lastChild.textContent = 'با صدا ببین'; loud = null; Sound.duck(false) } if (on < 0) return; au.pause(); li[on].classList.remove('on'); li[on].querySelectorAll('.on,.now').forEach(n => n.classList.remove('on', 'now')); on = -1; Sound.duck(false) };
  li.forEach((l, i) => l.querySelector('button').addEventListener('click', () => { const same = on === i; hush(); if (same) return; on = i; au = new Audio(`sound/moshtari-${i + 1}.mp3`); au.onended = hush; l.classList.add('on'); Sound.duck(true); au.play().catch(hush); const f = () => { if (on !== i) return; mark(au.currentTime); raf = requestAnimationFrame(f) }; f() }));

  /* ---- فیلم‌ها: بی‌صدا با زیرنویس می‌روند؛ با ضربه از اول، با صدا ---- */
  const stops = new Map(); $$('figure.film').forEach(n => n.addEventListener('click', () => { const v = n.querySelector('video'), b = n.querySelector('.seda'), same = loud === n; hush(); if (same) return; loud = n; v.muted = false; v.currentTime = 0; b.setAttribute('aria-pressed', true); b.lastChild.textContent = 'صدا روشنه'; Sound.duck(true); v.play().catch(hush) }));
  const reel = (n, y) => { stops.get(n)?.(); stops.delete(n); if (!y) { if (loud === n) hush(); return } if (calm) return; const v = n.querySelector('video'), q = n.querySelector('.qab'), gap = n.querySelector('.gap'), W = FILM[n.dataset.k].w; let at = -1, alive = true;
    const halt = Harekat.play(n.querySelector('canvas'), n.dataset.k, () => v.currentTime, n.dataset.k === 'sarma' ? {x: q.offsetWidth / 2, y: q.offsetHeight / 2, r: q.offsetHeight * .43} : {v: q.offsetHeight, y: q.offsetHeight * .94, g: gap.offsetTop + gap.offsetHeight / 2});
    const f = () => { if (!alive || !n.isConnected) return; const t = v.currentTime, i = Math.max(0, W.findIndex(p => t < p.at(-1)[1])); if (i !== at) { at = i; gap.innerHTML = W[i].map(w => `<span>${w[0]}</span>`).join(' ') } [...gap.children].forEach((s, j) => s.classList.toggle('now', t >= (j ? W[i][j - 1][1] : i ? W[i - 1].at(-1)[1] : 0))); requestAnimationFrame(f) }; f(); stops.set(n, () => { alive = false; halt() }) };

  /* ---- پشت بسته: دوربین روی همان نشان می‌رود ---- */
  const pic = $('.pack img'), marks = $$('.marks .row'), tellm = $('.tellm'); let m = -1, own = false, tour = 0;
  const near = (i, by) => { m = i; own ||= !!by; const n = NESHAN[i], c = (v) => Math.min(0, Math.max(1 - n.z, .5 - n.z * v)) * 100; pic.style.transform = `translate(${c(n.x)}%,${c(n.y)}%) scale(${n.z})`; marks.forEach((b, j) => { b.setAttribute('aria-pressed', j === i); b.classList.toggle('on', j === i) }); tellm.textContent = n.p; if (by) Sound.ting(i, .5) };
  near(0); marks.forEach((b, i) => b.addEventListener('click', () => near(i, true)));
  $('.gov button').addEventListener('click', () => { const d = document.getElementById('card'), im = d.querySelector('img'); im.src = 'img/govahi.webp'; im.alt = 'گواهینامه‌ی اهتمام به کیفیت'; d.querySelector('p').textContent = 'سازمان ملی استاندارد ایران، آبان ۱۴۰۳'; d.showModal() });

  /* ---- دیده شدن: عکس‌ها دیر می‌رسند، فیلم فقط جلوی چشم پخش می‌شود ---- */
  function bring(n) { const u = n.dataset.src; if (!u) return; delete n.dataset.src; if (n.tagName === 'IMG') n.src = u; else n.style.backgroundImage = `url(${u})` }
  const load = v => { if (!v.src) { v.src = `film/${v.dataset.f}.mp4`; v.preload = 'auto' } };
  const live = [], io = (f, o) => new IntersectionObserver(E => E.forEach(e => me === token && f(e.target, e.isIntersecting, e)), o), vids = $$('.solid video');
  const far = io((n, y) => { if (!y) return; far.unobserve(n); if (n === ba) pick(0); else if (n.dataset.f) load(n); else bring(n) }, {rootMargin: '900px 0px'}); [ba, ...vids, ...$$('.five [data-src],img[data-src]')].forEach(n => far.observe(n));
  const see = io((n, y) => { if (y) { n.classList.add('seen'); see.unobserve(n) } }, {rootMargin: '0px 0px -12% 0px'}); $$('.up').forEach(n => see.observe(n));
  const eye = io((n, y) => {
    if (n === ba) { seen = y; if (y && !his) show(); else if (!y) { clearTimeout(turn); play++; off?.(); off = null; put(50) } }
    else if (n === vit) { voff?.(); voff = y && !calm ? Harekat.play(vit.querySelector('canvas'), 'vitamin', null, {set: wet}) : null }
    else if (n.dataset.f) { const i = live.indexOf(n), was = live.at(-1); if (i >= 0) live.splice(i, 1); if (y) live.push(n); const now = live.at(-1), run = (v, k) => { if (!v) return; if (k && !calm) { load(v); v.play().catch(() => {}) } else v.pause(); const c = v.closest('.film'); if (c) reel(c, k) }; if (was !== now) { run(was, false); run(now, true) } } // هر لحظه فقط یک فیلم
    else { clearInterval(tour); if (y && !own && !calm) tour = setInterval(() => own || me !== token ? clearInterval(tour) : near((m + 1) % NESHAN.length), 2800) } }, {threshold: .6, rootMargin: '0px 0px -90px 0px'}); [ba, vit, ...vids, $('.pack')].forEach(n => eye.observe(n));

  /* ---- دکمه‌ی همیشگی: بخار می‌آید، سؤال اول از دلش درمی‌آید ---- */
  $('.dock .main').addEventListener('click', async () => { if (busy) return; busy = true; leave = true; hush(); Sound.ting(0); Ayne.sleep(false); if (solid.getBoundingClientRect().top < innerHeight) Ayne.mist(.2, 1); $('.story').classList.add('gone'); dock.classList.add('gone'); Ayne.fog(1, 520); Ayne.heal(480); Ayne.fadeFilm(620); await nap(640, 60); if (me === token) go({ans: [], on: 1}) });
}
