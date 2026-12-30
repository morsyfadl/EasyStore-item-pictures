# EasyStore Item Pictures

A small Windows program that lets staff add pictures to the items in their Easy Store inventory system, many at once, instead of one by one. Not made by or connected to the makers of Easy Store.

**[Download the newest version](https://github.com/morsyfadl/EasyStore-item-pictures/releases/latest)** (the Setup file) and open it. The computer needs Easy Store installed, and the program must first be enabled on the database by its administrator.

<a id="setup"></a>
<div dir="rtl">

## طريقة التسطيب

1. لازم يكون **Easy Store** متسطب على الجهاز.
2. افتح [صفحة التحميل](https://github.com/morsyfadl/EasyStore-item-pictures/releases/latest) ونزّل الملف اللي اسمه فيه **Setup** وآخره **exe**.
3. لو المتصفح قال إن الملف مش معروف، افتح قايمة التنزيلات واختار الاحتفاظ بالملف (**Keep**).
4. افتح الملف اللي نزل.

### لو ظهرت شاشة زرقا مكتوب فيها Windows protected your PC

الشاشة دي بتظهر مع أي برنامج جديد مش معروف لـ Microsoft ومعندوش شهادة مدفوعة. ظهورها مش معناه إن فيه فيروس.

**أول خطوة:** دوس على **More info** (الكلمة اللي تحتها خط).

<img src="docs/windows-1.png" width="420" alt="شاشة Windows الزرقا، وعليها علامة على More info">

**تاني خطوة:** هيظهر زرار **Run anyway** تحت، دوس عليه.

<img src="docs/windows-2.png" width="420" alt="نفس الشاشة، وعليها علامة على زرار Run anyway">

لو Windows عندك بالعربي، الزراير هتبقى في نفس الشاشة بس بالعربي.

اعمل كده بس لو نزّلت الملف من الصفحة دي. لو الملف وصلك من مكان تاني، امسحه ونزّله من هنا.

### بعد التسطيب

- هتلاقي أيقونة **Item Pictures** على سطح المكتب. افتح البرنامج منها كل مرة.
- أول ما يفتح، اختار اسمك أو اكتبه.
- شرح الاستخدام كله في زرار **المساعدة** فوق.
- البرنامج بيحدّث نفسه لوحده، فمش هتحتاج تكرر الخطوات دي.

### لو مفيش زرار Run anyway

يبقى الجهاز مانع البرامج دي خالص. ماتقفلش الحماية، وكلم المسؤول عن البرنامج.

</div>

## If Windows shows a blue warning

Press **More info**, then **Run anyway** (pictures above). It appears because the program is new to Microsoft and has no paid certificate. Do this only for a file downloaded from this page. If there is no Run anyway button, do not turn protection off: ask the administrator.

## What it can and cannot do

- It puts a picture on an item that has none, and takes off a picture that it added itself.
- It works as a database user that the server allows to change only the item picture. It checks this at every connection and stops if it is not true.
- Every change is written to a log outside Easy Store's database: which picture, when, and the name the person chose. Apart from the pictures, the program stores nothing in Easy Store.
- Pictures can come from this computer, the clipboard, the company's website, or Google Images, which is shown inside the program. The website address is kept with the log, not here.

## No secrets here

There is no password, Easy Store server address or private key in this repository. The program uses the connection that Easy Store already has on the computer, and opens the log with a one-way key made from it (`app/log.ps1`). `tools/sign.ps1` compares every file with that real login before each release and refuses to continue if any part of it appears.

## Updates

An installed copy looks at `release/latest.json` each time it opens. A new version is used only if it is signed with the owner's private key, which is not on GitHub.

## Files

| Folder | What it is |
|---|---|
| `app` | The program: `server.ps1` (window), `engine.ps1` (all database statements), `log.ps1` (who added what), `update.ps1`, `page.html`, `app.js`, `guide.js` (the user guide) |
| `setup` | Install, launch and uninstall. `Item Pictures.exe` is built from `tools/exe` |
| `tools` | Signing and publishing a new version, owner only |
| `docs` | Pictures for this page |
| `release` | Signed versions |

The font is IBM Plex Sans Arabic (SIL Open Font License, `app/fonts/LICENSE.txt`).
