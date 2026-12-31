---
sidebar: { group: "KernelSU से अंतर", order: 9 }
description: BakaSU की घड़ी पहचान, डिस्प्ले सेटिंग्स और रोटरी इनपुट API की सहायता से KernelSU मॉड्यूल WebUI को Wear OS के लिए अनुकूलित करें।
---

# WebUI

BakaSU, [KernelSU के मॉड्यूल WebUI](/kernelsu/module-webui/) को Wear OS के लिए
चार JavaScript हेल्पर के साथ विस्तारित करता है। आप फ़ोन और घड़ी दोनों पर वही
`webroot/index.html` उपयोग कर सकते हैं। लेआउट का चयन इस आधार पर करें कि **WebUI
कहाँ प्रदर्शित होता है**, न कि इस आधार पर कि मॉड्यूल कहाँ इंस्टॉल है।

## स्थानीय घड़ी की पहचान करें {#detect-watch}

`isRunningInWearOS()` केवल तभी `true` लौटाता है जब WebUI सीधे Wear OS घड़ी पर चल
रहा हो। यह फ़ोन पर `false` लौटाता है, जब फ़ोन किसी घड़ी मॉड्यूल को दूर से
प्रदर्शित करता है तो भी। यदि मैनेजर में यह API नहीं है तो भी यह `false` लौटाता
है।

इस पेज के हेल्पर [BakaSU की JavaScript
लाइब्रेरी](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js) से आते हैं।
[अपस्ट्रीम `kernelsu`
लाइब्रेरी](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts) इन्हें
निर्यात नहीं करती। यदि आप अपस्ट्रीम लाइब्रेरी का उपयोग करते हैं, तो आप मैनेजर के
JavaScript ब्रिज को सीधे जाँच सकते हैं:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## डिस्प्ले के अनुसार अनुकूलन करें {#environment}

`getWearOSEnvironmentInfo()` स्थानीय घड़ी WebUI के बाहर या API के अनुपलब्ध होने
पर `null` लौटाता है। अन्यथा यह इन फ़ील्ड वाला एक ऑब्जेक्ट लौटाता है:

| फ़ील्ड      | अर्थ                                                                                |
| ----------- | ----------------------------------------------------------------------------------- |
| `version`   | एनवायरनमेंट डेटा फ़ॉर्मेट का संस्करण, वर्तमान में `1`।                              |
| `scale`     | वर्तमान पेज स्केल फ़ैक्टर। `1` का अर्थ मूल आकार है।                                 |
| `round`     | गोल स्क्रीन के लिए `true`। महत्वपूर्ण नियंत्रणों को कोनों से दूर रखें।              |
| `hourCycle` | घड़ी का समय फ़ॉर्मेट: 12-घंटे की घड़ी के लिए `h12` या 24-घंटे की घड़ी के लिए `h23`। |

पेज खुलने पर प्रारंभिक मान पढ़ें। जब कोई मान बदलता है, तो मैनेजर
`wear-environment-change` को `window` पर डिस्पैच करता है और अद्यतन ऑब्जेक्ट
`event.detail` में होता है।

नीचे दिया गया उदाहरण सीधे ब्रिज का उपयोग करता है। हेल्पर के विपरीत,
`wearWebUi.getWearOSEnvironmentInfo()` एक JSON स्ट्रिंग लौटाता है। इसे एक बार
पार्स करें; इवेंट में पहले से ही एक ऑब्जेक्ट होता है।

```javascript
function updateLayout(info) {
  document.documentElement.classList.toggle('round', info.round);
}

const snapshot = window.wearWebUi?.getWearOSEnvironmentInfo?.();
if (snapshot) {
  updateLayout(JSON.parse(snapshot));
  window.addEventListener('wear-environment-change', event => {
    updateLayout(event.detail);
  });
}
```

```css
.round main {
  padding-inline: 15%;
}
```

## पेज स्केलिंग नियंत्रित करें {#scaling}

BakaSU घड़ियों पर डिफ़ॉल्ट रूप से पेज स्केलिंग सक्षम करता है। यदि आपका लेआउट मूल
आकार में ही घड़ी में फ़िट हो जाता है, तो `setScaleForWebViewEnable(false)` कॉल
करें। यह स्केल को `1` पर सेट करता है और टेक्स्ट ज़ूम बदले बिना पेज आकार नियंत्रण
छिपा देता है। स्केलिंग बहाल करने के लिए `true` पास करें या **हेल्पर का उपयोग
करते समय** तर्क छोड़ दें।

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## रोटरी इनपुट रीसेट करें {#rotary}

स्क्रॉल करने योग्य पैनल बंद करने के बाद, अगले क्राउन या बेज़ल स्क्रॉल को
व्यूपोर्ट के केंद्र की ओर भेजने के लिए `resetRotaryTarget()` कॉल करें। यह इनपुट
टारगेट को रीसेट करता है, पेज की स्क्रॉल स्थिति को नहीं।

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

फ़ोन पर, रिमोट कंपेनियन व्यू में, या जब मैनेजर में संबंधित API न हो, तो दोनों
नियंत्रण हेल्पर कुछ नहीं करते।
