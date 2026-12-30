'use strict';
/* The user guide behind the Help button. One language at a time.
   {name} = the label of the real button with that name in app.js, *text* = bold. */
const GUIDE = {
  ar: [
    ['قبل ما تبدأ',
      'البرنامج بيضيف صور للأصناف في Easy Store، وبس. مايقدرش يغيّر اسم أو سعر أو كمية.',
      { steps: [
        'افتح البرنامج واختار اسمك. لو مش موجود، اكتبه ودوس {save}. الاسم بيتسجل مع كل صورة.',
        'لو مش أنت اللي مكتوب فوق، دوس على الاسم وغيّره.',
        'اقفل شاشة الصنف في Easy Store قبل ما تضيف صورته.'
      ] }],
    ['الطريقة الأسهل: صور من موقعنا',
      'الأصناف اللي جنبها كلمة *موقعنا* ليها صورة على موقع الشركة، وهتلاقيها أول القايمة.',
      { steps: [
        'دوس على الصنف من القايمة.',
        'صور الموقع هتظهر. دوس على الأحسن فيهم.',
        'هتظهرلك الصورة كبيرة جنب الكود والاسم. لو هي نفس الصنف دوس {yes}، لو لأ دوس {no}.',
        'بعد ما تأكد، البرنامج ينقلك للصنف اللي بعده.'
      ] },
      '*لو عايز أسرع:* من غير ما تختار صنف، دوس {fromSite}. هيجيب صور 20 صنف، ويسألك عن كل واحدة لوحدها.',
      '*قارن كل صورة بالاسم.* فيه أكواد على الموقع لمنتج تاني خالص. لو السعر مختلف، هتلاقي تحذير برتقالي.'],
    ['صور من Google',
      'للأصناف اللي مالهاش صورة على موقعنا.',
      { steps: [
        'دوس على الصنف، وبعدها دوس {google}. هيفتح جوه البرنامج ويدوّر باسم الصنف.',
        'لو النتايج مش مناسبة، غيّر الكلام ودوس {google} تاني. الاسم بالإنجليزي أو رقم القطعة بيجيب نتايج أحسن.',
        'دوس على الصورة عشان تكبر.',
        'كليك يمين على *الصورة الكبيرة* واختار Copy image. الصورة الصغيرة بتطلع مش واضحة.',
        'هتظهرلك الصورة جنب الكود والاسم. دوس {yes} أو {no}.',
        'بعد ما تأكد، البرنامج ينقلك للصنف اللي بعده ويدوّر عليه. لو مش عايزه، دوس {skip}.',
        'لما تخلص، دوس {googleClose} وراجع الصور.'
      ] },
      '*أول مرة بس:* Edge ممكن يسأل عن الحافظة (clipboard). دوس Allow أو السماح.',
      '*لو الصورة ماظهرتش لوحدها:* حرّك الماوس على المربع اللي فوق ودوس Ctrl+V.',
      'سحب الصورة من Google للمربع مش هينفع، المتصفح بيمنعه. استخدم Copy image.',
      '*لو Google طلب حاجة أو شكله مقطوع:* دوس {googleTop}.',
      '*لو Google مش ظاهر:* دوس {googleOut}، وانسخ الصورة من هناك، وارجع هنا والصقها بـ Ctrl+V.'],
    ['صور من الجهاز',
      { list: [
        '*صورة واحدة:* دوس على الصنف، واسحب الصورة للمربع أو دوس {pickFiles}.',
        '*صور كتير مرة واحدة:* سمّي كل صورة بكود الصنف، زي E066.jpg، واسحبهم كلهم للبرنامج أو دوس {pickFolder}. كل صورة هتروح لصنفها لوحدها.',
        '*صورة من واتساب أو أي برنامج:* انسخها، دوس على الصنف، ودوس Ctrl+V.',
        'JPG و PNG و WEBP كلهم ينفعوا. البرنامج بيصغّر الصورة لوحده، والملف الأصلي مابيتغيرش.'
      ] }],
    ['إزاي تختار صورة صح',
      { list: [
        'تكون نفس القطعة بالظبط: نفس الموديل والمقاس والعدد.',
        'واضحة، والقطعة باينة كلها، ويفضل خلفية بيضا.',
        'من غير اسم محل تاني أو رقم تليفون عليها.',
        'لو مش متأكد إنها نفس القطعة، سيبها واسأل.'
      ] }],
    ['المراجعة والرفع',
      { steps: [
        'بص على كل كارت: الصورة فوق، والكود والاسم تحتها. لازم يكونوا نفس الصنف.',
        'دوس {send}. هتظهرلك كل الصور مرة أخيرة. راجعهم، علّم على {tick}، ودوس {askYes}. مفيش حاجة بتتحفظ في Easy Store قبل كده.',
        'لو الصنف كان مفتوح في Easy Store، اقفله وافتحه تاني عشان الصورة تظهر.'
      ] },
      'الكلام اللي تحت كل كارت معناه:',
      { table: [
        ['{ready}', 'تمام، هتترفع.'],
        ['{noItem}', 'البرنامج معرفش الصنف. اكتب الكود أو الاسم في الخانة واختاره.'],
        ['{needCheck}', 'لسه مأكدتش عليها، ومش هتترفع كده. دوس {check}.'],
        ['{dup}', 'شيل واحدة من الاتنين.'],
        ['{hasPic}', 'الصورة القديمة هتفضل زي ما هي. لو عايز تغيرها، شوف «لو الصورة غلط».'],
        ['{small}', 'هتترفع، بس الأحسن تجيب صورة أكبر.'],
        ['{broken}', 'الملف نوعه مش مدعوم أو تالف.']
      ] }],
    ['لو الصورة غلط',
      { list: [
        '*قبل الرفع:* دوس × على الكارت.',
        '*بعد الرفع:* افتح {tabDone}، دوّر على الصنف، ودوس {swap} أو {takeOff}.',
        '{swap} بتشيل القديمة الأول، وبعدها لازم تضيف الجديدة وترفعها.',
        'تقدر تغيّر الصور اللي اتضافت بالبرنامج ده بس. لو الصورة اتضافت أو اتغيرت من Easy Store، عدّلها من هناك.'
      ] }],
    ['القايمة والبحث',
      { list: [
        'القايمة متقسمة مجموعات، وكل مجموعة مكتوب عليها عددها: اللي على موقعنا الأول، بعدهم الموجود في المخزن، بعدهم الباقي.',
        'جوه كل مجموعة الترتيب بالكود، زي Easy Store. مفيش صنف مستخبي: انزل في القايمة وهتلاقيهم كلهم.',
        'ابحث بالكود، أو بأي كلام من الاسم بأي ترتيب، زي nozzle 0.4.',
        'شيل العلامة من {onlyMissing} عشان تشوف كل الأصناف.',
        'كلمة *متاح* جنب الصنف هي الكمية في كل المخازن مع بعض.'
      ] }],
    ['حاجات تانية',
      { list: [
        '{tabWho}: كل واحد ضاف كام صورة، وفاضل قد إيه.',
        'لتغيير اللغة، دوس English فوق.',
        'البرنامج بيحدّث نفسه لوحده أول ما يفتح، وبيقولك إيه الجديد. الجديد في كل نسخة مكتوب في آخر الصفحة دي.',
        'ممكن أكتر من واحد يشتغل في نفس الوقت من أجهزة مختلفة. لو حد سبقك لصنف، صورتك مش هتترفع عليه. قسّموا الأصناف بينكم.'
      ] }],
    ['لو حصلت مشكلة',
      { table: [
        ['مش قادر يوصل لـ Easy Store', 'اتأكد من النت، ودوس {retry}.'],
        ['البرنامج اتقفل', 'اقفل الشباك وافتحه تاني من أيقونة سطح المكتب.'],
        ['دايرة بتلف مكان الصورة', 'الصورة لسه بتتحمل، استنى شوية.'],
        ['الموقع مش بيسمح بتحميل الصورة', 'اختار صورة تانية، أو انسخها والصقها بـ Ctrl+V.'],
        ['أي حاجة تانية', 'صوّر الشاشة وابعتها لفضل.']
      ] }]
  ],
  en: [
    ['Before you start',
      'This program adds pictures to items in Easy Store, nothing else. It cannot change a name, price or quantity.',
      { steps: [
        'Open the program and choose your name. If it is not there, type it and press {save}. The name is saved with every picture.',
        'If the name at the top is not yours, press it and change it.',
        'Close the item in Easy Store before adding its picture.'
      ] }],
    ['The easiest way: pictures from our website',
      'Items marked *website* have a picture on the company website. They are at the top of the list.',
      { steps: [
        'Press the item in the list.',
        'Its website pictures appear. Press the best one.',
        'The picture opens big, beside the code and name. If it is the same item press {yes}, if not press {no}.',
        'After you confirm, the program moves to the next item.'
      ] },
      '*Faster:* with no item chosen, press {fromSite}. It brings the pictures of 20 items and asks you about each one.',
      '*Compare every picture with the name.* Some codes on the website belong to a different product. If the price is different, you see an orange warning.'],
    ['Pictures from Google',
      'For items with no picture on our website.',
      { steps: [
        'Press the item, then press {google}. It opens inside the program and searches for the item name.',
        'If the results do not fit, change the words and press {google} again. An English name or a part number works best.',
        'Press a picture to make it bigger.',
        'Right-click the *big picture* and choose Copy image. The small one comes out blurry.',
        'The picture opens beside the code and name. Press {yes} or {no}.',
        'After you confirm, the program moves to the next item and searches for it. To pass an item, press {skip}.',
        'When you finish, press {googleClose} and check the pictures.'
      ] },
      '*First time only:* Edge may ask about the clipboard. Press Allow.',
      '*If the picture does not open by itself:* move the mouse over the box above and press Ctrl+V.',
      'Dragging a picture from Google to the box does not work, because the browser blocks it. Use Copy image.',
      '*If Google asks for something or looks cut off:* press {googleTop}.',
      '*If Google does not show:* press {googleOut}, copy the picture there, then come back and paste it with Ctrl+V.'],
    ['Pictures from this computer',
      { list: [
        '*One picture:* press the item, then drag the picture to the box or press {pickFiles}.',
        '*Many at once:* name each picture with its item code, like E066.jpg, then drag them all in or press {pickFolder}. Each goes to its own item.',
        '*From WhatsApp or another program:* copy the picture, press the item, then press Ctrl+V.',
        'JPG, PNG and WEBP all work. The program makes the picture smaller by itself, and your file does not change.'
      ] }],
    ['Choosing the right picture',
      { list: [
        'It must be exactly the same part: same model, size and number of pieces.',
        'Clear, with the whole part showing, and a white background if possible.',
        'No other shop name or phone number on it.',
        'If you are not sure it is the same part, leave it and ask.'
      ] }],
    ['Checking and uploading',
      { steps: [
        'Look at each card: the picture on top, the code and name under it. They must be the same item.',
        'Press {send}. All the pictures are shown one last time. Look at them, tick {tick}, and press {askYes}. Nothing is saved in Easy Store before that.',
        'If the item was open in Easy Store, close it and open it again to see the picture.'
      ] },
      'What the words on a card mean:',
      { table: [
        ['{ready}', 'Good, it will be uploaded.'],
        ['{noItem}', 'The program does not know the item. Type the code or name in the box and choose it.'],
        ['{needCheck}', 'You have not confirmed it yet, so it will not be uploaded. Press {check}.'],
        ['{dup}', 'Remove one of the two.'],
        ['{hasPic}', 'The old picture stays as it is. To change it, see "If a picture is wrong".'],
        ['{small}', 'It will be uploaded, but a bigger picture is better.'],
        ['{broken}', 'The file type is not supported, or the file is damaged.']
      ] }],
    ['If a picture is wrong',
      { list: [
        '*Before uploading:* press × on the card.',
        '*After uploading:* open {tabDone}, find the item, and press {swap} or {takeOff}.',
        '{swap} removes the old picture first. You then have to add the new one and upload it.',
        'You can change only pictures added with this program. If a picture was added or changed in Easy Store, change it there.'
      ] }],
    ['The list and the search',
      { list: [
        'The list is in groups, each with its count: items on our website first, then items in stock, then the rest.',
        'Inside each group the order is by code, like Easy Store. No item is hidden: scroll down and they are all there.',
        'Search by code, or by any words of the name in any order, like nozzle 0.4.',
        'Untick {onlyMissing} to see every item.',
        '*Stock* next to an item is the quantity in all warehouses together.'
      ] }],
    ['Other things',
      { list: [
        '{tabWho}: how many pictures each person added, and how much is left.',
        'To change the language, press عربي at the top.',
        'The program updates itself when it opens and tells you what is new. The changes in every version are at the end of this page.',
        'Several people can work at the same time on different computers. If someone gets to an item first, yours will not be uploaded for it, so divide the items between you.'
      ] }],
    ['If something goes wrong',
      { table: [
        ['Cannot reach Easy Store', 'Check the internet, then press {retry}.'],
        ['The tool has closed', 'Close the window and open it again from the desktop icon.'],
        ['A turning circle instead of a picture', 'The picture is still loading. Wait a little.'],
        ['The website does not let the picture be downloaded', 'Choose another picture, or copy it and paste it with Ctrl+V.'],
        ['Anything else', 'Take a screenshot and send it to Fadl.']
      ] }]
  ]
};

/* What changed, newest first. Shown once after an update, and at the end of the guide. */
const NEWS = [
  ['1.7.0', {
    ar: ['سجل مين ضاف إيه بقى محفوظ بره Easy Store. مفيش حاجة هتتغير في شغلك، بس لازم يكون فيه نت.'],
    en: ['The record of who added what is now kept outside Easy Store. Nothing changes for you, but the internet must be working.'] }],
  ['1.6.3', {
    ar: ['زراير التبديل والشيل في صفحة {tabDone} بقت على خط واحد.', 'الاسم والوقت تحت كل صورة بقوا مترتبين صح.', 'اسم الصنف بقى تحت الكود بالظبط.'],
    en: ['The Replace and Remove buttons on the {tabDone} page are in one line.', 'The name and time under each picture are in the right order.'] }],
  ['1.6.2', {
    ar: ['خانة البحث والأزرار بتاعة Google اتشالت من جوه البرنامج، فالصور ظاهرة على مساحة أكبر. اكتب كلام البحث في الخانة اللي فوق.'],
    en: ['Google\'s own search box and tabs are hidden inside the program, so there is more room for the pictures. Type the search words in the box above.'] }],
  ['1.6.1', {
    ar: [
      'قبل ما أي صورة تتضاف لصنف، بتظهرلك كبيرة جنب الكود والاسم وتأكد عليها. البرنامج مش بينتقل للصنف اللي بعده غير بعد {yes}.',
      'قبل الرفع بتشوف كل الصور مرة أخيرة، ولازم تعلّم إنك راجعتهم.',
      'التحديث بيوصل أسرع بعد نشره.'
    ],
    en: [
      'Before a picture is put on an item, it opens big beside the code and name and you confirm it. The program moves to the next item only after {yes}.',
      'Before uploading you see all the pictures one last time and must tick that you checked them.',
      'Updates arrive sooner after they are published.'
    ] }],
  ['1.6.0', {
    ar: [
      'صور Google بقت أسهل: كليك يمين على الصورة الكبيرة واختار Copy image، والبرنامج هياخدها لوحده. السحب مش هينفع عشان المتصفح بيمنعه.',
      'القايمة بقت مجموعات مكتوب عليها عددها، وكل مجموعة بترتيب Easy Store.',
      'كل الأصناف بتظهر في القايمة، انزل لحد الآخر.',
      'دايرة بتلف لحد ما الصورة تتحمل.',
      'رسالة بالجديد بعد كل تحديث.'
    ],
    en: [
      'Pictures from Google are easier: right-click the big picture and choose Copy image, and the program takes it by itself. Dragging does not work because the browser blocks it.',
      'The list is in groups with their counts, each in the order of Easy Store.',
      'Every item is in the list, just keep scrolling.',
      'A turning circle shows while a picture is loading.',
      'This message, after every update.'
    ] }],
  ['1.5.0', {
    ar: ['Google بقى بيفتح جوه البرنامج.', 'شرح كامل في زرار {help}.'],
    en: ['Google Images opens inside the program.', 'A full guide in the {help} button.'] }],
  ['1.4.0', {
    ar: ['الأصناف اللي ليها صورة على موقعنا بقت في أول القايمة.', 'تنبيه لو الصورة صغيرة.'],
    en: ['Items with a picture on our website come first in the list.', 'A warning when a picture is small.'] }],
  ['1.3.0', {
    ar: ['صور من موقعنا.', 'مين ضاف كام صورة.', 'اختيار الاسم من قايمة.'],
    en: ['Pictures from our website.', 'Who added how many pictures.', 'Choose your name from a list.'] }]
];
