# शिवसेना नागरिक सेवा (React + Vite PWA)

## चालवा
```
npm install
npm run dev        # development
npm run build      # production + PWA
npm run preview
```
`.env` तुमच्या दिलेल्या प्रमाणेच आहे. `public/mp.jpg` हा खासदारांचा फोटो आहे (बदलायचा असल्यास फाईल replace करा).

## रचना
```
src/
  App.jsx              सर्व routes
  api/                 axios.js (instance + token), authApi.js, voterApi.js
  store/               Redux: authSlice.js (login/logout), index.js
  components/          Header, Footer, Hero, Field, ProtectedRoute
  pages/               Landing, Login, Register (wizard), Dashboard, ServicePage
  pages/register/      StepMobile, StepPersonal, StepAddress, StepPassword
  utils/constants.js   dropdown आणि सेवा यादी
```

## तपासायच्या गोष्टी (TODO)
- नोंदणी API: `authApi.js` मधील `registerCitizenApi` (`/auth/register`) - तुमचा खरा URL / payload जुळवा.
- विधानसभा / प्रभाग dropdown: `utils/constants.js` मध्ये सध्या नमुना यादी आहे.
- मतदार शोध: `api/voterApi.js` आणि `StepMobile.jsx` मधील keys तुमच्या search API नुसार बदला.
- Login/Register मध्ये OTP आपोआप भरतो (testing साठी). Production ला ती ओळ काढा.
