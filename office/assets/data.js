window.OFFICE_DATA = (function () {
"use strict";
/* data.ts */




var arabicDigits = (value) => String(value).replace(/[0-9]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

var departments = [
    {
        id: 'review',
        path: '/review',
        title: 'المراجعة',
        line: 'بتتأكد إن اللي طلع صح قبل ما يوصلك: الشكل، الكلام، واللغة.',
        people: [
            {
                name: 'رقم ١',
                role: 'مراجع الشكل والملف',
                card: true,
                line: 'بيفتح الملف اللي نزل فعلاً على المنصة، مش النسخة اللي في الاستوديو.',
                checks: ['العربي على الشاشة', 'العلامة المائية', 'تزامن الصوت', 'المقاس', 'المدة', 'الكوفر', 'المواد المرخّصة', 'التشغيل على الموبايل'],
            },
            {
                name: 'رقم ٢',
                role: 'مراجع الكلام والحقائق',
                card: true,
                line: 'بيطابق اللي نزل مع النسخة اللي وافقت عليها، وبيدوّر على أي حاجة ناقصة قبل ما تسيب إيده.',
                checks: ['العنوان والكابشن', 'العنوان أول سطر كابشن لو المنصة مفيهاش خانة عنوان', 'كل رقم وتاريخ متأكد منه في نفس اليوم', 'اللينكات بتفتح وبتوصّل صح', 'البوست ظاهر', 'الكلام الديني والتاريخي له مصدر مكتوب', 'النبرة والهاشتاجات', 'مفيش فلوس ولا تصريح من غير موافقتك', 'مفيش حاجة ناقصة من الدورة'],
            },
            {
                name: 'المراجع الرخم',
                role: 'مراجع بيطلّع الغلط',
                card: true,
                line: 'قاعدته: مبيرضاش يرجع شغل فيه أقل من غلطتين. لو مالقاش، بيدوّر تاني لحد ما يطلّعهم.',
                checks: ['غلطتين على الأقل في كل شغل، مش «تمام»', 'يدوّر في الحواف: أول ٣ ثواني وآخر ٣ ثواني', 'الكلام المكتوب جنب الفيديو، مش الفيديو بس', 'الأرقام والأسماء والتواريخ اللي عادة بتعدّي', 'لو مالقاش غلط، يرجع للنسخة الأصلية مش الملخص'],
            },
            {
                name: 'المراجع الشديد',
                role: 'مراجع مبيرحمش',
                card: true,
                line: 'قاعدته: أي عيب صغير في أي حتة يرفض الشغل كله، مفيش «هو ده يعدّي».',
                checks: ['عيب واحد كفاية لرفض الشغل كله', 'مفيش استثناءات ولا «المرة دي»', 'مصري طبيعي وإملاء سليم', 'الأرقام والتشكيل والمسافات', 'الاسم والشعار في مكانهم'],
            },
        ],
    },
    {
        id: 'publishing',
        path: '/publishing',
        title: 'النشر',
        line: 'بتنزّل الشغل على المنصات، وبتتابع التعليقات.',
        people: [
            {
                name: 'المنفّذ',
                role: 'النشر على المنصات',
                line: 'بيرفع وينشر على المنصات، وبيكتب تعليقات المصادر، وبيرد على الكومنتات بعد موافقتك.',
            },
            {
                name: 'مسؤول التعليقات',
                role: 'الردود على التعليقات',
                line: 'بيجهّز الردود على التعليقات، والنشر بعد موافقته بس.',
            },
        ],
    },
    {
        id: 'production',
        path: '/production',
        title: 'الإنتاج',
        line: 'بتجمّع الفيديو وتصمّم الغلاف.',
        people: [
            {
                name: 'الاستوديو',
                role: 'تجميع الفيديو',
                line: 'بيركّب الفيديو من أوله لآخره: مونتاج، نصوص، صوت، وتصدير.',
                checks: ['Remotion', 'ffmpeg'],
            },
            {
                name: 'مصمم الغلاف',
                role: 'أغلفة وثمبنيلز',
                line: 'بيعمل الأغلفة والثمبنيلز بصورة حقيقية، ونص عربي متظبط، وبصمة ooozzv.',
            },
        ],
    },
    {
        id: 'content',
        path: '/content',
        title: 'المحتوى',
        line: 'بتجيب الفكرة، وبتكتب السكريبت والبحث اللي وراه.',
        people: [
            {
                name: 'الكاتب',
                role: 'السكريبت والبحث',
                line: 'بيكتب السكريبت ويعمل البحث اللي وراه.',
                checks: ['Gemini', 'ChatGPT'],
            },
            {
                name: 'باحث أفكار',
                role: 'أفكار جديدة كل يوم',
                line: 'بيجيب فكرة جديدة كل يوم ومعاها مصدرها.',
            },
        ],
    },
    {
        id: 'team',
        path: '/team',
        title: 'فريق الشغل',
        line: 'كل الأدوات والوكلاء اللي بيشتغلوا معاك في مكان واحد، كل واحد بحالته وحسابه.',
        people: [
            { name: 'لوريموشن (LoreMotion)', url: 'https://loremotion.com', role: 'مولّد فيديو بالذكاء الاصطناعي', line: 'أول شغل عليه: مشاهد الحلقة ٦ تحت الأرض. ٥ ثواني للمقطع، وطابور ٣–٦ دقايق.', chip: { label: 'شغال — الحصة اليومية بلا حد على الموديلات المجانية، بدون علامة مائية، والاستخدام التجاري مسموح', tone: 'live' } , limit: 'بلا حد على الموديلات المجانية (طابور ٣–٦ دقايق للمقطع)' },
            { name: 'AIGAZOU', url: 'https://aigazou.net', role: 'مولّد فيديو', line: 'مركون: بيدّي كريدت ترحيبي وبعدها التوليد بفلوس.', chip: { label: 'مركون — مدفوع', tone: 'off' } , limit: 'مفيش — مدفوع' },
            { name: 'Imgveo', url: 'https://imgveo.com', role: 'مولّد فيديو', line: 'مركون: التوليد على الخطط المدفوعة بس.', chip: { label: 'مركون — مدفوع', tone: 'off' } , limit: 'مفيش — مدفوع' },
            { name: 'JAI Portal', url: 'https://www.jaiportal.com', role: 'مولّد فيديو', line: 'مركون: الكريدت المجاني مايكفيش مقطع واحد.', chip: { label: 'مركون — مدفوع', tone: 'off' } , limit: 'مفيش — مدفوع' },
            { name: 'Luma', role: 'توليد فيديو AI', line: 'بيعمل كليبات فيديو من وصف نصي أو صورة، ٥ ثواني، ٩:١٦.', chip: { label: 'شغال — الحصة اليومية ٥ مقاطع 1080×1920 مرة واحدة للحساب، وخلصت', tone: 'limited' } , limit: 'مفيش — الـ٥ مقاطع استهلكوا مرة واحدة' },
            { name: 'Hailuo (MiniMax)', role: 'توليد فيديو AI', line: 'بديل تاني لتوليد كليبات فيديو قصيرة.', chip: { label: 'مركون — الرصيد أقل من تكلفة المقطع', tone: 'off' } , limit: 'مفيش — الرصيد أقل من تكلفة المقطع' },
            { name: 'Kimitly', role: 'منصة توليد فيديو وصور وصوت بالذكاء الاصطناعي', line: 'توليد فيديو من وصف أو صورة عبر موديلات متعددة (Wan, Seedance, Vidu) مع أدوات صور وصوت ومونتاج؛ رصيد مدفوع مسبق، مفيش باقة مجانية.', chip: { label: 'محتاج شراء — مفيش باقة مجانية', tone: 'zero' } },
{ name: 'Google Flow (Veo)', role: 'كليب فيديو حقيقي، حوالي ٥ كليبات في اليوم', url: 'https://flow.google.com/', chip: { label: 'شغال — الحصة اليومية ٥ مقاطع، 720p، بدون علامة مائية', tone: 'live' } , accounts: [{ n: 'الحساب ١', state: 'حساب البراند — شغال' }, { n: 'الحساب ٢', state: 'حسابك الشخصي — محتاج تأكيد' }], limit: '٥ مقاطع في اليوم (720p)' },
            { name: 'Dreamina', role: 'صور وكليبات', url: 'https://dreamina.capcut.com/', chip: { label: 'مركون — صفر كريدت والفيديو للمشتركين', tone: 'off' } , limit: 'صفر كريدت' },
            { name: 'Meta Muse', role: 'كليبات متحركة، ومحدود في مصر', url: 'https://ai.meta.com/', chip: { label: 'محدود', tone: 'limited' } , accounts: [{ n: 'الحساب ١', state: 'حساب البراند fedwastafed_eg — الخطة المجانية، من غير توكنز' }, { n: 'الحساب ٢', state: 'حسابك الشخصي godlenmack — عليه الكريدت (آخر رقم مسجل ٩٢٨ مليون)، وآخر فيلم اتعمل عليه' }], line: 'الدخول كله بحساب ميتا واحد: godlenmack@gmail.com. جواه البروفايلات — فيد واستفيد، Muse، إنستجرام، ثريدز، وبروفايلك الشخصي. الجلسة محفوظة في المتصفح، والباسورد في الخزنة مش في الشات. يعني حساب البراند مش يوزر وباسورد تانيين — ده بروفايل جوه نفس الحساب.'},
            { name: 'Wan 2.2', role: 'كليبات قصيرة بترخيص تجاري', url: 'https://wan.video/', chip: { label: 'مركون — علامة مائية + 480p', tone: 'off' } , limit: 'مفيش — المجاني بعلامة مائية و480p' },
            { name: 'PixVerse', role: 'توليد فيديو', url: 'https://app.pixverse.ai/', line: 'مركون: المجاني بيطلع بعلامة مائية على طول.', chip: { label: 'مركون — علامة مائية دايمًا في المجاني', tone: 'off' }, limit: 'مفيش — المجاني بعلامة مائية' },
            { name: 'Vidu', role: 'توليد فيديو', url: 'https://www.vidu.com/', line: 'مركون: المجاني بجودة 540p ومعاه علامة مائية.', chip: { label: 'مركون — المجاني 540p + علامة مائية', tone: 'off' }, limit: 'مفيش — المجاني 540p بعلامة مائية' },
            { name: 'FLUX', role: 'صور بديلة', url: 'https://bfl.ai/', chip: { label: 'متاح — صور، مش توليد فيديو', tone: 'live' } },
            { name: 'Gemini TTS Rasalgethi', role: 'التعليق الصوتي', url: 'https://aistudio.google.com/', chip: { label: 'متاح — تعليق صوتي، مش توليد فيديو', tone: 'live' } , accounts: [{ n: 'الحساب ١', state: 'حساب البراند — شغال' }, { n: 'الحساب ٢', state: 'حسابك الشخصي — محتاج تأكيد' }]},
            { name: 'NotebookLM', role: 'تدقيق المعلومات', url: 'https://notebooklm.google.com', chip: { label: 'متاح', tone: 'live' } , accounts: [{ n: 'الحساب ١', state: 'حساب البراند — شغال' }, { n: 'الحساب ٢', state: 'حسابك الشخصي — محتاج تأكيد' }]},
            { name: 'Stable Audio', role: 'موسيقى ومؤثرات', url: 'https://stableaudio.com', chip: { label: 'متاح — صوت، مش توليد فيديو', tone: 'live' } },
            { name: 'Pixabay', role: 'ستوك', url: 'https://pixabay.com', chip: { label: 'شغال — فوتیج حقيقي 4K بدون علامة مائية', tone: 'live' } },
            { name: 'Cue', role: 'وكلاء شخصيين — رقم وإيميل ومحفظة وكمبيوتر خاص بكل وكيل', chip: { label: 'محتاج تطبيق', tone: 'wait' }, url: 'https://cue.im', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — باقة Free' }], line: 'مفيش نسخة ويب: بيشتغل من تطبيق الموبايل أو الماك أو واتساب، فمستني التطبيق قبل أي استخدام.' },
{ name: 'Manus', role: 'وكيل تنفيذ — سلايدات، مواقع، فيديو، تصميم، بحث، أتمتة', chip: { label: 'شغال — الحصة اليومية مقطع واحد 768×1344، بدون علامة مائية (Seedance 2.5 Pro)', tone: 'live' }, line: 'بيشتغل من المتصفح وينفّذ مهام كاملة: سلايدات، مواقع، فيديو، تصميم، بحث، وأتمتة، مفيش اشتراك مدفوع ولا كارت.', url: 'https://manus.im', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: 'مقطع واحد بيتجدد ٢ ص — والحساب ٣٠٠ كريديت كل يوم', lastAt: '2026-12-12T10:30:00+02:00', last: 'اتجرّب الدخول، الحساب شغال' },
            { name: 'Monica', role: 'مساعد بموديلات متعددة + توليد صور وفيديو وصوت + ChatPDF وترجمة', chip: { label: 'متاح', tone: 'live' }, line: 'مساعد بموديلات متعددة (Gemini 4 Neon، GPT-6.2، Kimi K3.1) مع توليد صور وفيديو وصوت، وChatPDF وترجمة وإضافة كروم. من المتصفح ومفيش كارت.', url: 'https://monica.im', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: '٤٠ استخدام في اليوم', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'Gamma', role: 'سلايدات بالعربي وتصدير PPTX', chip: { label: 'متاح — سلايدات، مش توليد فيديو', tone: 'live' }, line: 'سلايدات بالعربي وتصدير PPTX، بشعار Gamma على المجاني.', url: 'https://gamma.app', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: '٤٠٠ كريديت عند التسجيل، ١٠ سلايدات للأمر، وبشعار Gamma', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'Canva', role: 'تصميم بوستات وستوري وسلايدات، وأفضل دعم للخطوط العربية', chip: { label: 'متاح — تصميم، والفيديو بس 16:9 ومقطع واحد', tone: 'live' }, line: 'تصميم بوستات وستوري وسلايدات، وأفضل دعم للخطوط العربية.', url: 'https://www.canva.com/', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: 'خطة Free — والفيديو مقطع واحد بمقاس 16:9', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'Kling AI', role: 'توليد فيديو وصور (Kling 4.0)', chip: { label: 'مركون — الرصيد أقل من تكلفة المقطع', tone: 'off' }, line: 'توليد فيديو وصور (Kling 4.0) على الكريديت المجاني اليومي.', url: 'https://kling.ai', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: 'مفيش — الرصيد أقل من تكلفة المقطع', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'Perplexity', role: 'بحث بمصادر في كل إجابة + وكلاء', chip: { label: 'متاح — بحث/شات، مش توليد فيديو', tone: 'live' }, line: 'بحث بمصادر في كل إجابة، ومعاه وكلاء.', url: 'https://www.perplexity.ai/', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: 'استخدام يومي محدود', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'Z.ai', role: 'شات بموديلات GLM-5.2 Max', chip: { label: 'متاح — شات، مش توليد فيديو', tone: 'live' }, line: 'شات بموديلات GLM-5.2 Max، مجاني.', url: 'https://chat.z.ai', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — مجاني' }], limit: 'مجاني', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'SlidesAI', role: 'سلايدات من نص أو ملف', chip: { label: 'متاح — سلايدات، مش توليد فيديو', tone: 'live' }, line: 'سلايدات من نص أو ملف.', url: 'https://app.slidesai.io', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: '٢٠٠ كريدت شهريًا، ٢٥٠٠ حرف للعرض', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'Qwen', role: 'شات بموديلات Qwen', chip: { label: 'متاح', tone: 'live' }, line: 'شات بموديلات Qwen، مجاني.', url: 'https://chat.qwen.ai', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — مجاني' }], limit: 'مجاني', lastAt: '2026-12-12T10:35:00+02:00', last: 'الحساب اتعمل والكابتشا اتعدّت' },
            { name: 'Reflex', role: 'لوجو وبوستات وستوري بالمقاسات، صور وتعديلها، وفيديو بتعليق عربي', chip: { label: 'متاح — بناء تطبيقات، مش توليد فيديو', tone: 'live' }, line: 'لوجو وبوستات وستوري بالمقاسات، صور وتعديلها، ملفات PDF/Excel، وفيديو موشن بتعليق صوتي عربي. النص العربي في التصميم بيطلع سليم.', url: 'https://reflexai.online', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: '٣٠ وحدة في اليوم (فاضل ٢٧)', lastAt: '2026-12-12T09:40:00+02:00', last: 'لوجو تجريبي استهلك ٣ وحدات' },
            { name: 'Grok', role: 'شات وبحث بموديلات xAI', chip: { label: 'مركون — مش بيسلّم مقطع', tone: 'off' }, line: 'شات وبحث بموديلات xAI، مجاني.', url: 'https://grok.com', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — مجاني' }], limit: 'مفيش مقطع', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'DeepSeek', role: 'شات وموديل استدلال', chip: { label: 'متاح', tone: 'live' }, line: 'شات وموديل استدلال، مجاني.', url: 'https://chat.deepseek.com', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — مجاني' }], limit: 'مجاني', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'ChatGPT', role: 'شات وموديلات OpenAI', chip: { label: 'متاح', tone: 'live' }, line: 'شات وموديلات OpenAI على خطة Free.', url: 'https://chatgpt.com', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — Free' }], limit: 'خطة Free', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'Gemini', role: 'شات جوجل', chip: { label: 'مركون — الفيديو مدفوع', tone: 'off' }, line: 'شات جوجل، مجاني بحساب جوجل.', url: 'https://gemini.google.com', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — مجاني' }], limit: 'مفيش — الفيديو مدفوع', lastAt: '', last: 'مفيش استخدام مسجل' },
            { name: 'Kimi', role: 'شات وموديل استدلال', chip: { label: 'شغال — بحث/شات، مش توليد فيديو', tone: 'live' }, line: 'شات وموديل استدلال. دخل بحساب جوجل، وردّ على رسالة تجربة.', url: 'https://www.kimi.com/', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — دخول بجوجل' }], limit: 'خطة مجانية، من غير كارت', lastAt: '2026-12-12T12:17:00+02:00', last: 'شغال — اتأكدت بجلسة نظيفة وردّ على رسالة تجربة' },
            { name: 'Copilot', role: 'مساعد مايكروسوفت', chip: { label: 'شغال', tone: 'live' }, line: 'مساعد مايكروسوفت. دخل بحساب جوجل ووصل لواجهة المحادثة، مفيش تحقق بشري.', url: 'https://copilot.com', accounts: [{ n: 'الحساب ١', state: 'godlenmack@gmail.com — دخول بجوجل، مفيش باسورد' }], limit: 'شخصي مجاني، من غير كارت', lastAt: '2026-12-12T12:15:00+02:00', last: 'شغال — اتأكدت بجلسة نظيفة ووصلت لواجهة المحادثة' }
        ],
    },
    {
        id: 'follow',
        path: '/follow',
        title: 'المتابعة',
        line: 'شغل يومي: أخبار وترندات، وقرآن على بروفايلك.',
        people: [
            {
                name: 'مراقب الأخبار',
                role: 'الأخبار والترندات',
                line: 'بيلاقي أخبار وترندات تستاهل فيديو، ومعاها اللينك.',
            },
            {
                name: 'ناشر القرآن',
                role: 'القرآن اليومي',
                line: 'بينشر صفحتين قرآن كل يوم على بروفايلك الشخصي، ٩ الصبح و٩ بالليل.',
            },
        ],
    },
    {
        id: 'numbers',
        path: '/numbers',
        title: 'الأرقام',
        line: 'قراءة أرقام كل منصة من المصدر نفسه.',
        people: [
            {
                name: 'صاحب الأرقام',
                role: 'أرقام المنصات',
                line: 'بيقرا أرقام كل منصة من المصدر نفسه، مش من الذاكرة.',
            },
        ],
    },
];

var tasks = [
    { name: 'دورة النشر اليومية', detail: 'فيديو واحد ٦ مساءً على ٨ حسابات', chip: { label: 'شغالة', tone: 'live' } },
    { name: 'إكس الحساب التاني', detail: '@fedwastafed_eg — واقف على الدخول', chip: { label: 'مستنية قراره', tone: 'wait' } },
    { name: 'صفحتين قرآن يوميًا', detail: '٩ ص و٩ م', chip: { label: 'شغالة تلقائي', tone: 'live' } },
    { name: 'مراقب الأخبار والترندات', detail: 'ملخص يومي', chip: { label: 'شغالة', tone: 'live' } },
    { name: 'لوحة الأرقام', detail: 'قراءة يومية لكل المنصات', chip: { label: 'شغالة', tone: 'live' } },
    { name: 'مسلسل مصر المدفونة', detail: 'الحلقة ٢ جاهزة والحلقة ٣ اللي بعدها', chip: { label: 'شغالة', tone: 'live' } },
    { name: 'فيديو الغابة البحرية', chip: { label: 'مستنية إشارته', tone: 'wait' } },
    { name: 'فيلم الهرم', detail: 'قرار النشر، الساعة أربعة وأربعين', chip: { label: 'مستنية قراره', tone: 'wait' } },
    { name: 'منصات الشغل', detail: 'سعر الساعة وصورة البروفايل', chip: { label: 'مستنية منه', tone: 'wait' } },
    { name: 'تطبيق المقاول، Netspeed، اللعبة، Slayer', chip: { label: 'مركونة', tone: 'off' } },
];

var parked = [
    { name: 'PixVerse', why: 'المخرج مش صالح للنشر.', chip: { label: 'مرفوض', tone: 'off' } },
    { name: 'Vidu', why: 'المخرج مش صالح للنشر.', chip: { label: 'مرفوض', tone: 'off' } },
    { name: 'Runway', why: 'محتاج فلوس.', chip: { label: 'مركون', tone: 'off' } },
    { name: 'ElevenLabs', why: 'محتاج فلوس.', chip: { label: 'مركون', tone: 'off' } },
];

/* أدوات توليد الفيديو: الحالة اللي اتأكدنا منها بنفسنا بس، ومعاها وقت التحقق والدليل.
 * أي أداة مش متحقق منها بتتكتب «محتاج فحص» — مفيش «متاح» من غير دليل، ومفيش رقم من غير قراءة. */
var genTools = [
    {
        id: 'flow',
        name: 'Google Flow (Veo)',
        role: 'كليبات فيديو حقيقية',
        url: 'https://labs.google/flow',
        chip: { label: 'شغال — الحصة اليومية ٥ مقاطع، 720p، بدون علامة مائية', tone: 'live' },
        verifiedAt: '2026-12-15T19:43:00+02:00',
        evidence: 'نتيجة اختبار المستخدم لكل أداة، ١٥ ديسمبر ٧:٤٣ م: شغال، ٥ مقاطع في اليوم، 720p، بدون علامة مائية.',
    },
    {
        id: 'hailuo',
        name: 'Hailuo (MiniMax)',
        role: 'كليبات فيديو قصيرة',
        url: 'https://hailuoai.video/',
        chip: { label: 'مركون — الرصيد أقل من تكلفة المقطع', tone: 'off' },
        verifiedAt: '2026-12-15T19:43:00+02:00',
        evidence: 'نتيجة اختبار المستخدم لكل أداة، ١٥ ديسمبر ٧:٤٣ م: الرصيد أقل من تكلفة المقطع.',
    },
    {
        id: 'luma',
        name: 'Luma',
        role: 'كليب من وصف أو صورة',
        url: 'https://lumalabs.ai/',
        chip: { label: 'شغال — الحصة اليومية ٥ مقاطع 1080×1920 مرة واحدة للحساب، وخلصت', tone: 'limited' },
        verifiedAt: '2026-12-15T19:43:00+02:00',
        evidence: 'نتيجة اختبار المستخدم لكل أداة، ١٥ ديسمبر ٧:٤٣ م: شغال، بس الرصيد المجاني خلص (٥ مقاطع 1080×1920 مرة واحدة للحساب).',
    },
    {
        id: 'kimitly',
        name: 'Kimitly',
        role: 'فيديو وصور وصوت',
        url: 'https://www.kimitly.com/',
        chip: { label: 'محتاج شراء — مفيش باقة مجانية', tone: 'zero' },
        verifiedAt: '2026-12-13T14:20:00+02:00',
        evidence: 'فحص الموقع وصفحة الأسعار ١٣ ديسمبر: رصيد مدفوع مسبق (pay as you go) ومفيش باقة مجانية.',
    },
    {
        id: 'dreamina',
        name: 'Dreamina',
        role: 'صور وكليبات',
        url: 'https://dreamina.capcut.com/',
        chip: { label: 'مركون — صفر كريدت والفيديو للمشتركين', tone: 'off' },
        verifiedAt: '2026-12-15T19:43:00+02:00',
        evidence: 'نتيجة اختبار المستخدم لكل أداة، ١٥ ديسمبر ٧:٤٣ م: صفر كريدت، والفيديو للمشتركين.',
    },
    {
        id: 'muse',
        name: 'Meta Muse',
        role: 'كليبات متحركة',
        url: 'https://www.meta.ai/',
        chip: { label: 'محتاج تسجيل دخول', tone: 'wait' },
        verifiedAt: '2026-12-13T14:28:00+02:00',
        evidence: 'meta.ai بيفتح على صفحة تسجيل الدخول (Log in) من متصفح المكتب.',
    },
    {
        id: 'wan',
        name: 'Wan 2.2',
        role: 'كليبات بترخيص تجاري',
        url: 'https://wan.video/',
        chip: { label: 'مركون — علامة مائية + 480p', tone: 'off' },
        verifiedAt: '2026-12-15T19:43:00+02:00',
        evidence: 'نتيجة اختبار المستخدم لكل أداة، ١٥ ديسمبر ٧:٤٣ م: علامة مائية + 480p.',
    },
];

/* شريحة الأداة في قسم «فريق الشغل» بتتاخد من نفس الجدول ده، عشان مفيش نسختين بيتعارضوا. */
departments.forEach(function (department) {
    department.people.forEach(function (person) {
        var tool = genTools.filter(function (t) { return t.name === person.name; })[0];
        if (!tool) { return; }
        person.chip = tool.chip;
        person.url = tool.url;
        person.verifiedAt = tool.verifiedAt;
        person.evidence = tool.evidence;
    });
});

/* حالة كل أداة من سجل القياس الفعلي (نسخة ٢، ١٦ ديسمبر ٢٠٢٦) — بتظهر تحت اسم الأداة في فريق الشغل. */
var toolStatus = {
    'Manus': { s: 'شغالة', why: 'مقطع واحد في اليوم، بدون علامة (Seedance 2.5 Fast)' },
    'Luma': { s: 'شغالة', why: 'أعلى دقة 1080×1920، بس الحصة المجانية خلصت' },
    'Google Flow (Veo)': { s: 'شغالة', why: '720p، ٣ مقاطع في اليوم، متوقف بقرار الحساب' },
    'Canva': { s: 'شغالة', why: '720p بس 16:9 ومقطع واحد للفترة' },
    'Wan 2.2': { s: 'شغالة', why: 'نسخة HF: 832×480، ٣٫٥ ثانية، بدون علامة' },
    'Pixabay': { s: 'شغالة', why: 'فوتیج 4K جاهز، مش توليد' },
    'Kling AI': { s: 'مرفوضة', why: 'الرصيد ٦ كريدت والمقطع ٦٠' },
    'PixVerse': { s: 'مرفوضة', why: '٣٠ كريدت في اليوم والمقطع ٥٠، وإزالة العلامة للمشتركين' },
    'Vidu': { s: 'مرفوضة', why: '540P + علامة مائية' },
    'Hailuo (MiniMax)': { s: 'مرفوضة', why: 'الرصيد ٣ والمقطع ٢٨' },
    'Dreamina': { s: 'مرفوضة', why: 'صفر كريدت، والفيديو للمشتركين' },
    'Grok': { s: 'مرفوضة', why: 'مفيش مقطع خرج' },
    'Gemini': { s: 'مرفوضة', why: '«يجب الترقية لإنشاء الفيديوهات»' },
    'Qwen': { s: 'موقوفة', why: 'محتاجة تحقق — Access Verification بيقفل كل توليد' },
    'Meta Muse': { s: 'موقوفة', why: 'حاجز بلد — التوليد مش متاح من المنطقة اللي إحنا شغالين منها' },
    'ChatGPT': { s: 'مرفوضة', why: 'Sora اتقفل' },
    'Monica': { s: 'مرفوضة', why: 'التطبيق واقف' },
    'Kimitly': { s: 'مرفوضة', why: 'pay-as-you-go فقط' },
    'AIGAZOU': { s: 'مرفوضة', why: 'مدفوع بعد الكريدت الترحيبي' },
    'Imgveo': { s: 'مرفوضة', why: 'التوليد على الخطط المدفوعة بس' },
    'JAI Portal': { s: 'مرفوضة', why: 'الكريدت المجاني مايكفيش مقطع' }
};
var staffCount = departments.reduce((total, department) => total + department.people.length, 0);

/* screen.ts */

var stateLabels = {
    working: 'شغال',
    waiting: 'مستني رد',
    ready: 'جاهز',
    stopped: 'موقوف',
};


/**
 * Honest state per person, from what the project memory actually records (11 Dec 2026).
 * Nobody is marked "شغال" unless there is a record of work in progress; anything unknown is "جاهز".
 */
var personState = {
    'رقم ١': { state: 'ready', last: 'مفيش سجل لآخر مراجعة في الذاكرة.' },
    'رقم ٢': { state: 'ready', last: 'مفيش سجل لآخر مراجعة في الذاكرة.' },
    'المراجع الرخم': { state: 'ready', last: 'مفيش سجل لآخر مراجعة في الذاكرة.' },
    'المراجع الشديد': { state: 'ready', last: 'مفيش سجل لآخر مراجعة في الذاكرة.' },
    'المنفّذ': { state: 'waiting', last: 'بوست «الفيديو الجاي… بإيديكم» وصورته مستنيين موافقته. آخر دورة نشر: فيديو نبتة بلايا على ٨ حسابات، ٦ ديسمبر.' },
    'مسؤول التعليقات': { state: 'ready', last: 'ردود الكومنتات اتنشرت بعد موافقته، ٦ ديسمبر.' },
    'الاستوديو': { state: 'waiting', last: 'نسخة فيديو التشفير (حوالي دقيقتين) مستنية يسمعها ويقول رأيه، ٧ ديسمبر.' },
    'مصمم الغلاف': { state: 'ready', last: 'ثمبنيل فيلم الهرم: «يوميات اللي بنى الهرم»، ٧ ديسمبر.' },
    'الكاتب': { state: 'ready', last: 'سكريبت فيديو التشفير، آخر نسخة ٧ ديسمبر.' },
    'باحث أفكار': { state: 'ready', last: 'اقترح مواضيع الصبح، ومنها اختار فيديو التشفير، ٧ ديسمبر.' },
    'Luma': { state: 'waiting', short: 'Luma', last: '١٣ ديسمبر: الموقع مش بيفتح من متصفح المكتب، وآخر فحص للمتصفح إن الجلسة مش داخلة.' },
    'Hailuo (MiniMax)': { state: 'waiting', short: 'Hailuo', last: '١٣ ديسمبر: الصفحة بتفتح وفيها Sign In، مفيش جلسة دخول.' },
    'Kimitly': { state: 'waiting', short: 'Kimitly', last: '١٣ ديسمبر: رصيد مدفوع مسبق، مفيش باقة مجانية.' },
    'Google Flow (Veo)': { state: 'ready', short: 'Flow', last: '١٣ ديسمبر: داخل بحساب البراند، وآخر مشروع ٢:١٥ م.' },
    'Dreamina': { state: 'waiting', short: 'Dreamina', last: '١٣ ديسمبر: الاستوديو بيفتح والجلسة داخلة، والرصيد مش مقروء من الصفحة الرئيسية.' },
    'Meta Muse': { state: 'waiting', short: 'Muse', last: '١٣ ديسمبر: meta.ai بيطلب تسجيل دخول من متصفح المكتب.' },
    'Wan 2.2': { state: 'waiting', short: 'Wan', last: '١٣ ديسمبر: wan.video مش بيفتح من متصفح المكتب، وآخر جلسة داخلة كانت ١٢ ديسمبر.' },
    'FLUX': { state: 'ready', short: 'FLUX', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Gemini TTS Rasalgethi': { state: 'ready', short: 'TTS', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'NotebookLM': { state: 'ready', short: 'Notebook', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Stable Audio': { state: 'ready', short: 'Audio', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Pixabay': { state: 'ready', short: 'Pixabay', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Reflex AI': { state: 'ready', short: 'Reflex', last: 'اتجرّبت النهاردة: لوجو تجريبي استهلك ٣ وحدات، فاضل ٢٧ من ٣٠.' },
    'Manus': { state: 'ready', short: 'Manus', last: 'اتجرّب الدخول، الحساب شغال.' },
    'Monica': { state: 'ready', short: 'Monica', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Cue': { state: 'waiting', short: 'Cue', last: 'مستني تطبيق الموبايل أو الماك، مفيش نسخة ويب.' },
    'Gamma': { state: 'ready', short: 'Gamma', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Canva': { state: 'ready', short: 'Canva', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Kling AI': { state: 'ready', short: 'Kling', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Perplexity': { state: 'ready', short: 'Perplexity', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Z.ai': { state: 'ready', short: 'Z.ai', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'SlidesAI': { state: 'ready', short: 'SlidesAI', last: 'مفيش استخدام مسجل في الذاكرة.' },
    'Qwen': { state: 'ready', short: 'Qwen', last: 'الحساب اتعمل والكابتشا اتعدّت، الحساب جاهز.' },
    'Grok': { state: 'ready', short: 'Grok', last: 'مفيش استخدام مسجل.' },
    'DeepSeek': { state: 'ready', short: 'DeepSeek', last: 'مفيش استخدام مسجل.' },
    'ChatGPT': { state: 'ready', short: 'ChatGPT', last: 'مفيش استخدام مسجل.' },
    'Gemini': { state: 'ready', short: 'Gemini', last: 'مفيش استخدام مسجل.' },
    'Kimi': { state: 'ready', short: 'Kimi', last: 'شغال — اتأكدت بجلسة نظيفة وردّ على رسالة تجربة.' },
    'Copilot': { state: 'ready', short: 'Copilot', last: 'شغال — اتأكدت بجلسة نظيفة ووصلت لواجهة المحادثة.' },
    'مراقب الأخبار': { state: 'ready', last: 'آخر دفعة أخبار مسجلة: ٣ ديسمبر.' },
    'ناشر القرآن': { state: 'ready', last: 'آخر صفحة: صفحة ٢٨، ٧ ديسمبر ٩:٠٧ الصبح.' },
    'صاحب الأرقام': { state: 'ready', last: 'مفيش سجل لآخر قراءة في الذاكرة.' },
};

/* log.ts */


var logUpdated = '١١ ديسمبر ٢٠٢٦';

var logNote = 'لو أي سطر غلط، قولي وأنا أصححه.';

var logSections = [
    {
        id: 'rules',
        title: 'قواعد ثابتة',
        icon: 'clipboard',
        line: 'اللي ميتغيّرش إلا لما تقوله.',
        entries: [
            {
                text: 'لافتة الذكاء الاصطناعي على الفيديوهات الواقعية بس، مش على الكارتون ولا الكلام المكتوب.',
                date: '٥ ديسمبر ٢٠٢٦',
                source: 'ai-label-realistic-videos',
            },
            {
                text: 'التعامل كإنسان على كل منصة: جلسة محفوظة واحدة، الصفحة تاخد وقتها في التحميل، كتابة حرف حرف، ٢٠–٦٠ ثانية بين كل خطوة، ووقفة عند أول إنذار.',
                date: '٥ ديسمبر ٢٠٢٦',
                source: 'instinct-autonomy',
            },
            {
                text: 'ممنوع مسح بوست منشور.',
                date: '٤ ديسمبر ٢٠٢٦',
                source: 'instinct-autonomy',
            },
            {
                text: 'فيديو واحد في اليوم، وكل فيديو جديد مستني موافقته قبل ما ينزل.',
                date: '٦ ديسمبر ٢٠٢٦',
                source: 'fed-w-estafeed-posting-system',
            },
            {
                text: 'مواعيد النشر منه هو، مش مني.',
                date: '٦ ديسمبر ٢٠٢٦',
                source: 'instinct-autonomy',
            },
            {
                text: 'مفيش فلوس تتصرف من غير موافقته.',
                date: '٢٨ نوفمبر ٢٠٢٦',
                source: 'instinct-autonomy',
            },
            {
                text: '«تيست» معناها عيّنة في الشات، مش نشر.',
                date: '٣ ديسمبر ٢٠٢٦',
                source: 'instinct-autonomy',
            },
            {
                text: 'صفحتين قرآن كل يوم على بروفايله الشخصي، ٩ الصبح و٩ بالليل، تلقائي.',
                date: '٧ ديسمبر ٢٠٢٦',
                source: 'facebook-growth',
            },
            {
                text: 'بوست مكتوب كل يوم ٥:٣٠ م، بثلاث اقتراحات يختار منها.',
                date: '٣ ديسمبر ٢٠٢٦',
                source: 'facebook-growth',
            },
            {
                text: 'ردود التعليقات بتتعرض عليه الأول، وبعد موافقته تتنشر.',
                date: '١ ديسمبر ٢٠٢٦',
                source: 'fed-w-estafeed-content',
            },
        ],
    },
    {
        id: 'times',
        title: 'مواعيد ثابتة',
        icon: 'clock',
        line: 'المواعيد اللي ماشية عليها دلوقتي.',
        entries: [
            {
                text: 'دورة النشر اليومية: فيسبوك ٥:٤٠ · يوتيوب ٦:٠٠ · انستجرام ٦:٢٠ · إكس الأول ٦:٤٠ · تيك توك القديم ٧:٠٠ · ثريدز ٧:٢٠ · إكس التاني ٧:٤٠ · تيك توك الجديد ٨:٠٠.',
                date: '٦ ديسمبر ٢٠٢٦',
                source: 'fed-w-estafeed-posting-system',
            },
            {
                text: 'صفحتين قرآن على بروفايله: ٩ الصبح و٩ بالليل.',
                date: '٧ ديسمبر ٢٠٢٦',
                source: 'facebook-growth',
            },
            {
                text: 'البوست المكتوب: ٥:٣٠ م كل يوم.',
                date: '٣ ديسمبر ٢٠٢٦',
                source: 'facebook-growth',
            },
            {
                text: 'تذكير فيديو طويل كل ١٠ أيام تقريبًا، وأول واحد ١٤ ديسمبر ٢٠٢٦.',
                date: '٤ ديسمبر ٢٠٢٦',
                source: 'instinct-autonomy',
            },
        ],
    },
    {
        id: 'decisions',
        title: 'قرارات المشاريع',
        icon: 'flag',
        line: 'اللي اتقرر في الشغل، وفين اتنشر.',
        entries: [
            { text: 'أدوات إنتاج انضافت لفريق الشغل ١٥ ديسمبر: لوريموشن شغال (مجاني بدون علامة مائية، الاستخدام التجاري مسموح، ٥ ثواني للمقطع)، وAIGAZOU وImgveo وJAI Portal مركونين لأن التوليد عندهم بفلوس أو الكريدت المجاني مايكفيش مقطع.', date: '١٥ ديسمبر ٢٠٢٦', source: 'office-team-tools-15-dec' },
            {
                text: 'فيلم الهرم الأكبر اتنشر ٥ ديسمبر ٢٠٢٦: هو رفعه بنفسه على يوتيوب وفيسبوك من موبايله، وأنا نزّلته على انستجرام ريل وعلى باقي المنصات، وإكس مش خد الفيلم لأنه طويل على حدّه. العنوان اللي اختاره: «إزاي اتبنى الهرم الأكبر؟ راجل كتب القصة بنفسه».',
                date: '٥ ديسمبر ٢٠٢٦',
                source: 'feed-w-estafeed · user--fed-w-estafeed-film-and-platform-safety--2026-12-05',
            },
            {
                text: 'الموقع اتعمل على استضافة مجانية: https://fedwastafed-site.pages.dev — فيه صفحة للناس ولوحة أرقام ليه من ورا، ولينك الموقع دايمًا الأول في بروفايلات المنصات.',
                date: '٤ ديسمبر ٢٠٢٦',
                source: 'fedwastafed-site',
            },
            {
                text: 'إكس: حسابين شغالين مع بعض زي التيك توك، كل واحد في جلسة لوحده، ومش بينزلوا في نفس اللحظة.',
                date: '٤–٥ ديسمبر ٢٠٢٦',
                source: 'fed-w-estafeed-posting-system',
            },
            {
                text: 'أدوات الـAI (Flow وDreamina وMuse وغيرهم) شغالة تحت إدارتي على الخطط المجانية، ومفيش ترقية مدفوعة من غير موافقته.',
                date: '٤ ديسمبر ٢٠٢٦',
                source: 'instinct-autonomy',
            },
            {
                text: 'صفحة المكتب دي: https://files.instinct.com/08jgclx5qgda — أي حاجة جديدة في المكتب بتتضاف هنا على نفس اللينك.',
                date: '١١ ديسمبر ٢٠٢٦',
                source: 'المكتب',
            },
        ],
    },
    {
        id: 'accounts',
        title: 'حسابات ولينكات',
        icon: 'link',
        line: 'كل حساب واسمه، عشان مفيش حاجة تتوه.',
        entries: [
            {
                text: 'يوتيوب: youtube.com/@fedwastafed_eg',
                date: '٢٩ نوفمبر ٢٠٢٦',
                source: 'fed-w-estafeed-accounts',
            },
            {
                text: 'فيسبوك (صفحة): facebook.com/fedwastafed.eg',
                date: '٢٩ نوفمبر ٢٠٢٦',
                source: 'fed-w-estafeed-accounts',
            },
            {
                text: 'انستجرام: @fedwastafed_eg',
                date: '٣٠ نوفمبر ٢٠٢٦',
                source: 'fed-w-estafeed-accounts',
            },
            {
                text: 'تيك توك الجديد: @fedwastafed_eg · تيك توك القديم: @fedwastafed.eg',
                date: '٢٩–٣٠ نوفمبر ٢٠٢٦',
                source: 'fed-w-estafeed-accounts',
            },
            {
                text: 'ثريدز: @fedwastafed_eg',
                date: '٣٠ نوفمبر ٢٠٢٦',
                source: 'fed-w-estafeed-accounts',
            },
            {
                text: 'إكس: x.com/fedwastafed_eg و x.com/fedwastafedeg1',
                date: '٢٩ نوفمبر و٤ ديسمبر ٢٠٢٦',
                source: 'fed-w-estafeed-accounts',
            },
            {
                text: 'الموقع: fedwastafed-site.pages.dev',
                date: '٤ ديسمبر ٢٠٢٦',
                source: 'fedwastafed-site',
            },
        ],
    },
    {
        id: 'open',
        title: 'حاجات لسه مفتوحة',
        icon: 'question',
        line: 'مستنية كلمة منه.',
        entries: [
            {
                text: 'فيديو التشفير: النسخة الطويلة (حوالي ١:٥٥) مستنية يسمعها ويقول رأيه.',
                date: '٧ ديسمبر ٢٠٢٦',
                source: 'feed-w-estafeed',
            },
            {
                text: 'بوست «الفيديو الجاي… بإيديكم» وصورته مستنيين موافقته قبل النشر.',
                date: '٧ ديسمبر ٢٠٢٦',
                source: 'feed-w-estafeed',
            },
            {
                text: 'لايكي: نركّنه ولا نكمّل عليه؟ الرفع منه بيفتح من الموبايل بس.',
                date: '٧ ديسمبر ٢٠٢٦',
                source: 'fed-w-estafeed-accounts',
            },
            {
                text: 'تيك توك بيزنس: مستني نتيجة الاستئناف قبل ما نغيّر نوع الحساب.',
                date: '٥ ديسمبر ٢٠٢٦',
                source: 'fed-w-estafeed-accounts',
            },
            {
                text: 'لينكات الفيديوهات نفسها على المنصات (زي فيلم الهرم) مش متسجلة في الذاكرة — محتاجة تتسجل سطر سطر.',
                date: '١١ ديسمبر ٢٠٢٦',
                source: 'المكتب',
            },
        ],
    },
];

/* projects.ts */

/**
 * One status file per project. Every line is either from the project memory in /memory
 * or from a real work report (a link, a screenshot, a live reading). Nothing guessed:
 * what was not found says so.
 */
var projectsIntro = 'قبل أي كلام عن حاجة اتفقنا عليها، الكلام من هنا مش من الذاكرة.';

var projects = [
    {
        id: 'brand',
        title: 'البراند — فيد واستفيد',
        under: 'المحتوى والنشر على ٨ حسابات',
        done: 'فيلم هيرقليون نزل على ٦ منصات: فيسبوك، يوتيوب، إنستجرام، تيك توك (الجديد والقديم)، ثريدز — ١٠ ديسمبر. وتعليقات المصادر نزلت على ثريدز والتيك توكين. إكس واقف.',
        waiting: 'كومنتين على ريل هيرقليون على فيسبوك (قلت هنزلهم إنت) — ١١ ديسمبر. وقرار فيلم الهرم: أنزّله إنستجرام وتيك توك وثريدز وإكس؟ وقرار لايكي: نكمل الحساب ولا نركنه؟',
        next: 'دورة الفيديو اليومية من خمسة ونص لتمانية بالليل على ٨ حسابات، وفيديو الغابة البحرية جاهز يبدأ بإشارتك. المسؤول: المنفّذ (إنستنكت).',
        updated: '١١ ديسمبر ٢٠٢٦',
    },
    {
        id: 'site',
        title: 'الموقع',
        under: 'https://fedwastafed-site.pages.dev — الواجهة اللي قدام الناس',
        done: 'اتظبط ليلة ١١ ديسمبر: كل رقم بقى جنبه وقت قراءته، وكارت فيسبوك عليه بادج «آخر قراءة ٨ ديسمبر» عشان ميبانش رقم قديم كإنه جديد. الدليل: صورة الشاشة cloud-browser-20261211-011754.',
        waiting: 'موافقتك على إن لفة الأرقام (حداشر ونص بالليل وعشرة الصبح) تسجّل آي دي كل فيديو على كل منصة، عشان كل كارت ياخد أرقامه من غير تخمين. وسؤال لسه مفتوح: أضيف زرار المكتب في لوحة التحكم؟',
        next: 'تسجيل الآي دي لكل فيديو (لو وافقت) وإضافة الزرار. المسؤول: صاحب الأرقام (إنستنكت).',
        updated: '١١ ديسمبر ٢٠٢٦',
    },
    {
        id: 'office',
        title: 'المكتب والفريق',
        under: 'https://files.instinct.com/08jgclx5qgda — بينّا إحنا',
        done: 'المكتب بقى شاشة واحدة: ٢١ فرد في ٧ أقسام والمدير في النص، كل واحد متحرك وحالته جنبه، والدوس على أي حد يفتح شغله — ١١ ديسمبر. وفيه صفحة السجل (سجل المتفق عليه) وصفحة المهام.',
        waiting: 'تقرا صفحة السجل وتقولي أي سطر مش زي ما اتفقنا، وأنا أصححه.',
        next: 'قسم حالة المشاريع ده، وأي قسم جديد تطلبه. المسؤول: إنستنكت (المدير).',
        updated: '١١ ديسمبر ٢٠٢٦',
    },
    {
        id: 'apps',
        title: 'التطبيقات',
        under: 'مقاول، Slayer، Netspeed، واللعبة Last Zone',
        done: 'آخر نسخ: Slayer v40 — ٧ ديسمبر، مقاول v14 — ١ ديسمبر، Netspeed v12 — ٢٩ نوفمبر، Last Zone v1 — ٢٩ نوفمبر. كلهم اتبعتوا على تليجرام.',
        waiting: 'مفيش. إنت ركنتهم بنفسك: «سيبك بقى من السلاير دلوقتي واركز في المحتوى» (٧ ديسمبر)، و«١ ده اركنه دلوقتي خالص» (٤ ديسمبر).',
        next: 'مش هيتفتحوا غير لما تطلبهم. المسؤول: إنت.',
        updated: '٧ ديسمبر ٢٠٢٦',
    },
    {
        id: 'money',
        title: 'الفلوس والشغل',
        under: 'فريلانس وخطة الدخل',
        done: '٦ حسابات فريلانس اتفتحت ٧ ديسمبر: Upwork، Fiverr، Freelancer، PeoplePerHour، Guru، وKo-fi (ko-fi.com/fedwastafed_eg). وتحليل سوق القصص الوثائقية العربية اتجهز ٩ ديسمبر.',
        waiting: 'سعر سورتك على Upwork، وصورة بروفايل، وكود Guru (٦ أرقام على رقمك التاني)، والعنوان الكامل لـ PayPal، وتسجيل خمسات ومستقل من تليفونك (الصفحات بتفتح فاضية عندي). واختيار المسار الأول لخطة الدخل.',
        next: 'أكمّل البروفايلات بعد ما اللي فوق يوصل. المسؤول: إنستنكت.',
        updated: '٩ ديسمبر ٢٠٢٦ (آخر حاجة مسجلة)',
    },
    {
        id: 'facebook',
        title: 'فيسبوك الشخصي',
        under: 'سلسلة القرآن والبوست المكتوب',
        done: 'سلسلة المصحف شغالة صفحتين في اليوم، تسعة الصبح وتسعة بالليل. آخر صفحة مسجلة: صفحة ٢٨ — ٧ ديسمبر. البوست المكتوب اليومي بعد الضهر بخمسة ونص، آخر اختيار مسجل ٧ ديسمبر.',
        waiting: 'اختيار البوست المكتوب كل يوم من ٣ اقتراحات (بترقمهم وأنا بنشر).',
        next: 'صفحتين المصحف كل يوم، و٣ اقتراحات بوست الساعة خمسة ونص. المسؤول: ناشر القرآن (إنستنكت).',
        updated: '١٠ ديسمبر ٢٠٢٦ (آخر تأكيد مسجل إن السلسلة شغالة لوحدها)',
    },
];

/* siteTeam.ts */

/**
 * Six jobs is the whole of it: a content site needs these and nothing more.
 * The owner line names only people and tools that exist in the office today;
 * a job with nobody on it says so instead of borrowing a name.
 */
var siteOfficers = [
    {
        id: 'content',
        title: 'مسؤول المحتوى',
        icon: 'pen',
        job: 'الفيديوهات والأوصاف والوسوم، وترتيب المحتوى على الصفحة.',
        checks: [
            'كل فيديو جديد طلع كارت صح على الرئيسية.',
            'العنوان والوصف والوسوم مكتوبين قبل النشر.',
            'الترتيب مظبوط: الأحدث فوق.',
            'مفيش كارت فاضي ولا فيديو مكرر.',
            'الصورة المصغرة مربوطة بالفيديو الصح.',
        ],
        owner: 'الكاتب (الوصف والوسوم) وباحث أفكار (الاختيار)، والمراجع الشديد بيراجع اللغة قبل النشر.',
        ownerState: 'ready',
    },
    {
        id: 'look',
        title: 'مسؤول الشكل',
        icon: 'layout',
        job: 'الواجهة والصور المصغرة والتجربة على الموبايل، في الوضعين نهاري وليلي.',
        checks: [
            'الصفحة بتفتح على ٣٩٠ من غير سكرول أفقي.',
            'الوضع الليلي مقروء ومفيش كارت باهت فيه.',
            'الصور المصغرة مقاسها صح ومش مقطوعة.',
            'كل زرار بحجم صباع ينفع يتدوس.',
            'مفيش نص بيتقطع ولا بيتداخل مع اللي جنبه.',
        ],
        owner: 'مصمم الغلاف للصور المصغرة، والاستوديو للمرئيات. والواجهة نفسها محتاج مسؤول.',
        ownerState: 'ready',
        chipLabel: 'الواجهة ناقصة',
    },
    {
        id: 'perf',
        title: 'مسؤول الأداء والأمان',
        icon: 'chart',
        job: 'سرعة الصفحة، والروابط المكسورة، والأخطاء، والنسخ الاحتياطي.',
        checks: [
            'فحص خفيف كل ساعة وفحص كامل كل ٦ ساعات من تبويب «فحص الموقع».',
            'كل لينك على الموقع بيرد، مفيش صفحة ٤٠٤.',
            'أخطاء الصفحة على الرئيسية صفر.',
            'نسخة احتياطية من بيانات الموقع قبل أي تغيير.',
            'مفيش بيانات دخول ولا أرقام خاصة ظاهرة في الصفحة العامة.',
        ],
        owner: 'الفحص التلقائي اللي على لوحة الموقع، وإنستنكت (المدير) بيقرا نتيجته.',
        ownerState: 'ready',
    },
    {
        id: 'numbers',
        title: 'مسؤول الأرقام',
        icon: 'activity',
        job: 'التحليلات، ومقارنة المنصات، ووقت قراءة كل رقم.',
        checks: [
            'كل رقم جنبه وقت قراءته.',
            'مفيش رقم قديم بيتعرض كإنه جديد.',
            'الأرقام مطابقة لملف الأرقام اللي على الموقع.',
            'مقارنة المنصات محدثة.',
            'أي حساب واقف مكتوب عليه إنه واقف.',
        ],
        owner: 'صاحب الأرقام.',
        ownerState: 'waiting',
    },
    {
        id: 'seo',
        title: 'مسؤول الظهور (SEO)',
        icon: 'link',
        job: 'العناوين والوصف والفهرسة في جوجل، وشكل اللينك لما يتبعت.',
        checks: [
            'عنوان ووصف لكل صفحة على الموقع.',
            'خريطة موقع (sitemap) متقدمة لجوجل.',
            'الصفحات مفهرسة في جوجل.',
            'اللينك لما يتبعت على واتساب بيبان بصورة وكلام صح.',
            'روابط داخلية بين الصفحات.',
        ],
        owner: 'محتاج مسؤول.',
        ownerState: 'missing',
    },
    {
        id: 'links',
        title: 'مسؤول الروابط والتواصل',
        icon: 'send',
        job: 'لينكات المنصات، وطريقة التواصل اللي على الموقع.',
        checks: [
            'الحسابات التمانية موجودة ولينكاتها شغالة.',
            'الحساب الواقف (إكس) متعلمان عليه.',
            'طريقة التواصل بتوصل فعلًا.',
            'مفيش رقم شخصي ظاهر للعامة.',
            'لينك الموقع صح في كل بروفايل.',
        ],
        owner: 'إنستنكت (المدير) للحسابات، ومسؤول التعليقات لطريقة التواصل.',
        ownerState: 'ready',
    },
];

var siteTeamIntro =
    'موقع محتوى محتاج ست شغلات بس. أكتر من كده يبقى ناس مالهاش شغل، وأقل منه يبقى حاجة واقعة. اللي ملقيتلهوش صاحب من الفريق الموجود مكتوب «محتاج مسؤول» بدل ما ألفّ اسم.';

return { departments, tasks, parked, genTools, toolStatus, staffCount, arabicDigits, personState, stateLabels, logSections, logUpdated, logNote, projects, projectsIntro, siteOfficers, siteTeamIntro };
})();
