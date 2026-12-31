---
sidebar: { parent: /kernelsu/module }
description: KernelSU मॉड्यूल के लिए अंतर्निहित की-वैल्यू कॉन्फ़िगरेशन, जिसमें स्थायी और अस्थायी मान ksud module config कमांड से प्रबंधित किए जाते हैं।
---

# मॉड्यूल कॉन्फ़िगरेशन

KernelSU एक अंतर्निहित कॉन्फ़िगरेशन सिस्टम प्रदान करता है जो मॉड्यूल को स्थायी
या अस्थायी की-वैल्यू सेटिंग्स संग्रहीत करने देता है। कॉन्फ़िगरेशन
`/data/adb/ksu/module_configs/<module_id>/` में बाइनरी फ़ॉर्मेट में संग्रहीत
होते हैं, जिनकी विशेषताएँ इस प्रकार हैं:

## कॉन्फ़िगरेशन प्रकार

- **पर्सिस्ट कॉन्फ़िग** (`persist.config`): रीबूट के बाद भी बना रहता है और तब तक
  बना रहता है जब तक स्पष्ट रूप से हटाया न जाए या मॉड्यूल अनइंस्टॉल न हो जाए
- **अस्थायी कॉन्फ़िग** (`tmp.config`): प्रत्येक बूट पर post-fs-data चरण के दौरान
  स्वचालित रूप से साफ़ कर दिया जाता है

कॉन्फ़िगरेशन पढ़ते समय, समान कुंजी के लिए अस्थायी मान स्थायी मानों को प्राथमिकता
देते हैं।

## मॉड्यूल स्क्रिप्ट में कॉन्फ़िगरेशन का उपयोग

सभी मॉड्यूल स्क्रिप्ट (`post-fs-data.sh`, `service.sh`, `boot-completed.sh`,
आदि) `KSU_MODULE` एनवायरनमेंट वेरिएबल के मॉड्यूल ID पर सेट होने के साथ चलती हैं।
आप अपने मॉड्यूल का कॉन्फ़िगरेशन प्रबंधित करने के लिए `ksud module config` कमांड
का उपयोग कर सकते हैं:

```bash
# Get a configuration value
value=$(ksud module config get my_setting)

# Set a persistent configuration value
ksud module config set my_setting "some value"

# Set a temporary configuration value (cleared on reboot)
ksud module config set --temp runtime_state "active"

# Set value from stdin (useful for multiline or complex data)
ksud module config set my_key <<EOF
multiline
text value
EOF

# Or pipe from command
echo "value" | ksud module config set my_key

# Explicit stdin flag
cat file.json | ksud module config set json_data --stdin

# List all configuration entries (merged persist + temp)
ksud module config list

# Delete a configuration entry
ksud module config delete my_setting

# Delete a temporary configuration entry
ksud module config delete --temp runtime_state

# Clear all persistent configurations
ksud module config clear

# Clear all temporary configurations
ksud module config clear --temp
```

## सत्यापन सीमाएँ

कॉन्फ़िगरेशन सिस्टम निम्नलिखित सीमाएँ लागू करता है:

- **अधिकतम कुंजी लंबाई**: 256 बाइट
- **अधिकतम मान लंबाई**: 1MB (1048576 बाइट)
- **अधिकतम कॉन्फ़िग प्रविष्टियाँ**: प्रति मॉड्यूल 32
- **कुंजी फ़ॉर्मेट**: `^[a-zA-Z][a-zA-Z0-9._-]+$` से मेल खाना चाहिए (मॉड्यूल ID
  के समान)
  - अक्षर (a-zA-Z) से शुरू होनी चाहिए
  - अक्षर, संख्याएँ, बिंदु (`.`), अंडरस्कोर (`_`), या हाइफ़न (`-`) शामिल हो सकते
    हैं
  - न्यूनतम लंबाई: 2 वर्ण
- **मान फ़ॉर्मेट**: कोई प्रतिबंध नहीं - इसमें न्यूलाइन, नियंत्रण वर्ण आदि सहित
  कोई भी UTF-8 वर्ण शामिल हो सकता है।
  - लंबाई प्रीफ़िक्स के साथ बाइनरी फ़ॉर्मेट में संग्रहीत, जिससे सभी डेटा की
    सुरक्षित हैंडलिंग सुनिश्चित होती है

## जीवनचक्र

- **बूट पर**: सभी अस्थायी कॉन्फ़िगरेशन post-fs-data चरण के दौरान साफ़ कर दिए
  जाते हैं
- **मॉड्यूल अनइंस्टॉल पर**: सभी कॉन्फ़िगरेशन (दोनों पर्सिस्ट और अस्थायी)
  स्वचालित रूप से हटा दिए जाते हैं
- कॉन्फ़िगरेशन मैजिक नंबर `0x4b53554d` ("KSUM") और संस्करण सत्यापन के साथ बाइनरी
  फ़ॉर्मेट में संग्रहीत होते हैं

## उपयोग के मामले

कॉन्फ़िगरेशन सिस्टम इनके लिए आदर्श है:

- **उपयोगकर्ता प्राथमिकताएँ**: उन मॉड्यूल सेटिंग्स को संग्रहीत करें जिन्हें
  उपयोगकर्ता WebUI या Action स्क्रिप्ट के माध्यम से कॉन्फ़िगर करते हैं
- **फ़ीचर फ़्लैग**: मॉड्यूल को पुनः इंस्टॉल किए बिना मॉड्यूल सुविधाएँ
  सक्षम/अक्षम करें
- **रनटाइम स्थिति**: ऐसी अस्थायी स्थिति ट्रैक करें जो रीबूट पर रीसेट होनी चाहिए
  (अस्थायी कॉन्फ़िग का उपयोग करें)
- **इंस्टॉलेशन सेटिंग्स**: मॉड्यूल इंस्टॉलेशन के दौरान किए गए विकल्पों को याद
  रखें
- **जटिल डेटा**: JSON, बहु-पंक्ति टेक्स्ट, Base64 एन्कोडेड डेटा, या कोई भी
  संरचित सामग्री (1MB तक) संग्रहीत करें

<!-- tip title -->

सर्वोत्तम प्रथाएँ

- उन उपयोगकर्ता प्राथमिकताओं के लिए पर्सिस्ट कॉन्फ़िग का उपयोग करें जो रीबूट के
  बाद भी बनी रहनी चाहिए
- रनटाइम स्थिति या फ़ीचर टॉगल के लिए अस्थायी कॉन्फ़िग का उपयोग करें जिन्हें बूट
  पर रीसेट होना चाहिए
- उपयोग से पहले अपनी स्क्रिप्ट में कॉन्फ़िगरेशन मानों का सत्यापन करें
- कॉन्फ़िगरेशन समस्याओं को डीबग करने के लिए `ksud module config list` कमांड का
  उपयोग करें

<!-- /tip -->

## उन्नत सुविधाएँ

मॉड्यूल कॉन्फ़िगरेशन सिस्टम उन्नत उपयोग मामलों के लिए विशेष कॉन्फ़िगरेशन
कुंजियाँ प्रदान करता है:

### मॉड्यूल विवरण को ओवरराइड करना {#overriding-module-description}

आप `description` फ़ील्ड को `module.prop` से `override.description` कॉन्फ़िगरेशन
कुंजी सेट करके गतिशील रूप से ओवरराइड कर सकते हैं:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

मॉड्यूल सूची प्राप्त करते समय, यदि `override.description` कॉन्फ़िग मौजूद है, तो
यह `module.prop` के मूल विवरण को प्रतिस्थापित कर देगा। यह इनके लिए उपयोगी है:
- मॉड्यूल विवरण में गतिशील स्थिति जानकारी प्रदर्शित करना
- उपयोगकर्ताओं को रनटाइम कॉन्फ़िगरेशन विवरण दिखाना
- मॉड्यूल को पुनः इंस्टॉल किए बिना मॉड्यूल स्थिति के आधार पर विवरण अपडेट करना

### प्रबंधित सुविधाएँ घोषित करना

मॉड्यूल `manage.<feature>` कॉन्फ़िगरेशन पैटर्न का उपयोग करके घोषित कर सकते हैं
कि वे किन KernelSU सुविधाओं को प्रबंधित करते हैं। समर्थित सुविधाएँ KernelSU के
आंतरिक `FeatureId` एनम से मेल खाती हैं:

**समर्थित सुविधाएँ:**
- `su_compat` - SU संगतता मोड
- `kernel_umount` - कर्नेल स्वचालित अनमाउंट

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**यह कैसे काम करता है:**
- `manage.<feature>` कुंजी की उपस्थिति दर्शाती है कि मॉड्यूल उस सुविधा को
  प्रबंधित कर रहा है
- मान वांछित स्थिति दर्शाता है: सक्षम के लिए `true`/`1`, अक्षम के लिए
  `false`/`0` (या कोई अन्य मान)
- किसी सुविधा को प्रबंधित करना बंद करने के लिए, कॉन्फ़िगरेशन कुंजी को पूरी तरह
  हटा दें

प्रबंधित सुविधाएँ मॉड्यूल सूची API के माध्यम से `managedFeatures` फ़ील्ड
(अल्पविराम-पृथक स्ट्रिंग) के रूप में उजागर की जाती हैं। यह इनकी अनुमति देता है:
- KernelSU मैनेजर को यह पता लगाने की कि कौन से मॉड्यूल किन KernelSU सुविधाओं को
  प्रबंधित करते हैं
- कई मॉड्यूल के एक ही सुविधा को प्रबंधित करने के प्रयास में टकराव की रोकथाम
- मॉड्यूल और मुख्य KernelSU कार्यक्षमता के बीच बेहतर समन्वय

<!-- warning title -->

केवल समर्थित सुविधाएँ

केवल ऊपर सूचीबद्ध पूर्वनिर्धारित सुविधा नामों (`su_compat`, `kernel_umount`) का
उपयोग करें। ये वास्तविक KernelSU आंतरिक सुविधाओं के अनुरूप हैं। अन्य सुविधा
नामों का उपयोग त्रुटियाँ उत्पन्न नहीं करेगा लेकिन कोई कार्यात्मक उद्देश्य पूरा
नहीं करता।

<!-- /warning -->
