import React from "react";

import { Form, Button, Tabs, Tab, Modal } from "react-bootstrap";
import { ConductIntro } from "../styles/privacyandTerms.js";
import { ConductContent } from "../styles/privacyandTerms.js";
import { ConductRuleList } from "../styles/privacyandTerms.js";
import { ConductContainer } from "../styles/privacyandTerms.js";
import { ConductModalTitle } from "../styles/privacyandTerms.js";
import { TermsCheckboxWrapper } from "../styles/privacyandTerms.js";

export default function PrivacyandTerms({
  setShowTermsModal,
  setAcceptedTerms,
  acceptedTerms,
}) {
  const conductRules = [
    "Registration is a serious commitment. By registering, every player agrees to follow this Code of Conduct during all cricket matches, tournaments, training sessions, and team activities.",
    "Treat all players, coaches, organisers, referees, opponents, spectators, and venue staff with respect, regardless of their background, nationality, religion, language, or level of ability.",
    "Physical fights, pushing, hitting, threatening behaviour, intimidation, and any form of physical violence are strictly prohibited.",
    "Verbal abuse, insults, bullying, harassment, discrimination, aggressive arguments, and provoking other people are not acceptable.",
    "Do not create problems, disturb others, damage facilities, or behave in a way that makes the playing field unsafe or uncomfortable for anyone.",
    "Respect the decisions of match officials, coaches, and organisers. If you disagree with a decision, raise your concern calmly and respectfully.",
    "Follow the rules of cricket, fair play, the instructions of organisers, and the safety rules of the sports facility.",
    "Players must arrive on time, cooperate with their teammates, and take responsibility for their behaviour both on and off the field.",
    "Any incident, conflict, injury, or safety concern should be reported to the coach or organisers as soon as possible. Do not respond to conflict with violence or threats.",
    "The organisers may investigate reported misconduct and take appropriate action. Depending on the seriousness of the incident, consequences may include a warning, temporary suspension, removal from a match or team, or termination of membership. The player should have an opportunity to explain their side before a disciplinary decision is made, where appropriate.",
    "Serious incidents or suspected criminal behaviour may be reported to the relevant Finnish authorities. In an emergency, call 112.",
    "By accepting these terms, I confirm that I understand these rules and agree to follow them. I understand that serious misconduct may result in suspension or removal from the team.",
  ];

  const pashtoRules = [
    "نوم لیکنه یو جدي مسؤلیت دی. د نوم لیکنې له لارې هر لوبغاړی ژمنه کوي چې د کرکټ په ټولو سیالیو، ټورنمنټونو، تمرینونو او د ټیم په فعالیتونو کې به د چلند دغه اصول مراعاتوي.",
    "له ټولو لوبغاړو، روزونکو، تنظیموونکو، د لوبې له چارواکو، سیالانو، نندارچیانو او د ورزشي ځای له کارکوونکو سره په درناوي چلند وکړئ، پرته له دې چې د هغوی شالید، تابعیت، مذهب، ژبه یا د لوبې کچه څه وي.",
    "فزیکي جګړه، ټېل وهل، وهل ټکول، ګواښونه، وېرول او هر ډول فزیکي تاوتریخوالی په کلکه منع دي.",
    "کنځل، سپکاوی، ځورونه، تبعیض، توندې شخړې او د نورو پارول د منلو وړ نه دي.",
    "داسې ستونزې مه جوړوئ چې نورو ته مزاحمت وکړي، ورزشي وسایلو او ځایونو ته زیان ورسوي، یا د لوبې ډګر د نورو لپاره ناامنه او ناراحته کړي.",
    "د لوبې د چارواکو، روزونکو او تنظیموونکو پرېکړو ته درناوی وکړئ. که له کومې پرېکړې سره موافق نه یاست، خپله نیوکه په ارامه او درناوي سره څرګنده کړئ.",
    "د کرکټ اصول، د عادلانه لوبې اصول، د تنظیموونکو لارښوونې او د ورزشي ځای د خوندیتوب مقررات مراعات کړئ.",
    "لوبغاړي باید پر وخت حاضر شي، له خپلو ملګرو سره همکاري وکړي او د لوبې په ډګر دننه او بهر د خپل چلند مسؤلیت ومني.",
    "هره پېښه، شخړه، ټپ یا د خوندیتوب اندېښنه ژر تر ژره روزونکي یا تنظیموونکو ته راپور کړئ. شخړې ته په تاوتریخوالي یا ګواښونو ځواب مه ورکوئ.",
    "تنظیموونکي کولای شي د ناوړه چلند راپورونه وڅېړي او مناسبه پرېکړه وکړي. د پېښې د جدي والي له مخې، پایلې کېدای شي شفاهي یا لیکلی اخطار، لنډمهاله ځنډول، له لوبې یا ټیم څخه ایستل، یا د غړیتوب ختمول وي. د انضباطي پرېکړې تر کولو مخکې، د اړتیا په صورت کې باید لوبغاړي ته د خپل نظر د څرګندولو فرصت ورکړل شي.",
    "جدي پېښې یا د جرم شکمن موارد اړوندو فنلنډي چارواکو ته راپور کېدای شي. په بیړني حالت کې له ۱۱۲ سره اړیکه ونیسئ.",
    "د دې شرایطو په منلو سره، زه تاییدوم چې دغه اصول مې درک کړي او د مراعاتولو ژمنه کوم. زه پوهېږم چې جدي سرغړونه کېدای شي د موقتي ځنډولو یا له ټیم څخه د ایستلو سبب شي.",
  ];

  const dariRules = [
    "ثبت‌نام یک تعهد جدی است. با ثبت‌نام، هر بازیکن موافقت می‌کند که در تمام مسابقات کرکت، تورنمنت‌ها، تمرینات و فعالیت‌های تیمی از این اصول رفتاری پیروی کند.",
    "با تمام بازیکنان، مربیان، برگزارکنندگان، داوران، تیم‌های رقیب، تماشاگران و کارمندان محل ورزشی با احترام رفتار کنید؛ بدون در نظر گرفتن پیشینه، ملیت، مذهب، زبان یا سطح مهارت آنان.",
    "جنگ و درگیری فیزیکی، هل دادن، لت‌وکوب، تهدید، ترساندن و هر نوع خشونت فیزیکی به‌طور جدی ممنوع است.",
    "توهین، دشنام، آزار و اذیت، زورگویی، تبعیض، مشاجره‌های تند و تحریک دیگران قابل قبول نیست.",
    "مشکلاتی ایجاد نکنید که باعث مزاحمت دیگران شود، به امکانات ورزشی آسیب برساند یا میدان بازی را برای دیگران ناامن و ناراحت‌کننده سازد.",
    "به تصمیم‌های داوران، مربیان و برگزارکنندگان احترام بگذارید. اگر با تصمیمی موافق نیستید، اعتراض خود را با آرامش و احترام بیان کنید.",
    "قوانین کرکت، اصول بازی جوانمردانه، دستورالعمل‌های برگزارکنندگان و مقررات ایمنی محل ورزشی را رعایت کنید.",
    "بازیکنان باید به‌موقع حاضر شوند، با هم‌تیمی‌های خود همکاری کنند و مسئولیت رفتارشان را در داخل و خارج از میدان بازی بپذیرند.",
    "هرگونه حادثه، درگیری، آسیب‌دیدگی یا نگرانی امنیتی را در اسرع وقت به مربی یا برگزارکنندگان گزارش دهید. در پاسخ به اختلافات از خشونت یا تهدید استفاده نکنید.",
    "برگزارکنندگان می‌توانند گزارش‌های مربوط به رفتار نادرست را بررسی کرده و اقدامات مناسب را انجام دهند. بسته به جدیت موضوع، اقدامات می‌تواند شامل اخطار، تعلیق موقت، محرومیت از مسابقه یا تیم، یا لغو عضویت باشد. در صورت لزوم، پیش از تصمیم انضباطی باید به بازیکن فرصت داده شود تا نظر و توضیحات خود را بیان کند.",
    "حوادث جدی یا موارد مشکوک به جرم ممکن است به مراجع مربوطه در فنلند گزارش شود. در شرایط اضطراری با شماره ۱۱۲ تماس بگیرید.",
    "با پذیرش این شرایط، تأیید می‌کنم که این اصول را درک کرده‌ام و متعهد به رعایت آن‌ها هستم. می‌دانم که تخلفات جدی ممکن است باعث تعلیق یا اخراج من از تیم شود.",
  ];

  const RuleList = ({ rules, rtl = false }) => (
    <ConductContent $rtl={rtl}>
      <ConductIntro>
        <h4>Code of Conduct and Sportsmanship</h4>
        <p>
          <strong>Important:</strong> We take every membership registration
          seriously. Respect, safety, and fair play are expected from everyone.
        </p>
      </ConductIntro>

      <ConductRuleList>
        {rules.map((rule, index) => (
          <li key={index}>{rule}</li>
        ))}
      </ConductRuleList>
    </ConductContent>
  );
  return (
    <ConductContainer fluid>
      <Modal.Header>
        <Modal.Title className="w-100 text-center">
          <ConductModalTitle>Code of Conduct and Terms</ConductModalTitle>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Tabs
          defaultActiveKey="english"
          id="terms-language-tabs"
          className="mb-3"
          fill
        >
          <Tab eventKey="english" title="English">
            <RuleList rules={conductRules} />
          </Tab>

          <Tab eventKey="pashto" title="پښتو">
            <RuleList rules={pashtoRules} rtl />
          </Tab>

          <Tab eventKey="dari" title="دری">
            <RuleList rules={dariRules} rtl />
          </Tab>
        </Tabs>
      </Modal.Body>

      <TermsCheckboxWrapper>
        <Form.Check
          type="checkbox"
          id="modalTermsAccept"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          label="I have read, understood, and agree to follow the Code of Conduct and Terms."
        />
      </TermsCheckboxWrapper>

      <Modal.Footer>
        <Button variant="secondary" onClick={() => setShowTermsModal(false)}>
          Close
        </Button>

        <Button
          className="accept-terms-btn"
          onClick={() => setShowTermsModal(false)}
          disabled={!acceptedTerms}
        >
          Accept Terms
        </Button>
      </Modal.Footer>
    </ConductContainer>
  );
}
