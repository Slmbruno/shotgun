const authHtml = `
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />

    <title>PULSAR LANDING UNAUTHORIZED</title>

    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/normalize/5.0.0/normalize.min.css"
    />

    <style>
      @import url(https://fonts.googleapis.com/css?family=Special+Elite);

      * {
        font-size: 100%;
        box-sizing: border-box;
      }

      html,
      body {
        position: relative;
        width: 100%;
        min-height: 100%;
        margin: 0;
        background: rgb(8, 14, 34);
        font-family: Special Elite;
        line-height: 1.4em;
        color: #607779;
        overflow: hidden;
      }

      .background-logo {
        z-index: 0;
        opacity: 0.1;
        position: fixed;
        top: 0px;
        right: 0px;
        width: 100%;
        height: 100%;
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        background-image: url(/pulsar-background.svg);
      }

      .err {
        overflow: hidden;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }

      #V0rInB1bHNhciJbNV0rI {
        color: #fff;
        align-self: center;
        text-align: center;
        width: 643px;
        font-size: 2.5rem;
        line-height: 3rem;
        animation: anim 2.5s infinite ease;
        text-shadow: -1px 2px 0px #000, -2px 3px 0px rgba(0, 0, 0, 0.8),
          3px 4px 0px rgba(0, 0, 0, 0.3), 5px -5px 0px #d24858, 6px 6px 0px rgba(0, 0, 0, 0.4);
      }

      .Tm90aGluZyB0byBiZSBmb3VuZCBoZXJl {
        text-shadow: -1px 2px 0px #000, -2px 3px 0px rgba(0, 0, 0, 0.8),
          3px 4px 0px rgba(0, 0, 0, 0.3), 2px -2px 0px #d24858, 6px 6px 0px rgba(0, 0, 0, 0.4);
        line-height: 2rem;
        font-size: 1.5rem;
        text-transform: uppercase;
        color: #fff;
        text-align: center;
        align-self: center;
        margin-top: 30px;
      }

      .gg {
        position: fixed;
        width: 100%;
        height: 100%;
        top: 0;
        right: 0;
      }

      .hidden {
        display: none !important;
      }

      .center {
        position: relative;
        z-index: 1;
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
      }

      .twitter-logo {
        text-decoration: none;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        padding: 12px 25px;
        border-radius: 25px;
        background-color: rgb(22, 27, 46);
        margin-top: 100px;
        font-size: 13px;
        font-family: Inter, sans-serif;
        color: #999999;
        letter-spacing: 0.75;
        transition: all 0.2s;
      }

      .twitter-logo:hover {
        background-color: rgb(28, 35, 55);
        color: #bbbbbb;
        transform: scale(1.1);
      }

      .twitter-logo svg {
        width: 20px;
        margin-right: 12px;
      }

      @media (max-width: 968px) {
        .err #V0rInB1bHNhciJbNV0rI {
          width: 80%;
          font-size: 4.83vw;
          line-height: 6.5vw;
        }

        .Tm90aGluZyB0byBiZSBmb3VuZCBoZXJl {
          font-size: 3vw;
          line-height: 3.5vw;
        }
      }

      /* prettier-ignore */
      @keyframes anim {0% {transform: none;opacity: 0.75;}7% {transform: translate(2px, 3px);opacity: 0.85;text-shadow: -5px 5px 0px #93a1ab;}10% {transform: none;opacity: 0.65;}27% {transform: none;opacity: 0.75;}30% {transform: translate(5px, 2px);opacity: 0.5;}35% {transform: none;opacity: 0.75;}52% {transform: none;opacity: 0.85;}55% {transform: translate(5px, 1px);opacity: 0.5;}50% {transform: none;opacity: 0.75;}72% {transform: none;opacity: 0.85;}75% {transform: translate(2px, 6px);opacity: 0.5;}80% {transform: none;opacity: 0.75;}100% {transform: none;opacity: 0.85;}}
    </style>
  </head>

  <body translate="no">
    <div class="background-logo"></div>

    <div id="InB1bHNhciJbM" class="gg hidden">Secret code here</div>

    <div class="center">
      <img src="/pulsar-logo-default.svg" alt="pulsar-logo" width="100" style="margin-bottom: 125px" />
      <section class="err">
        <div id="V0rInB1bHNhciJbNV0rI">ERROR: 401 [UNAUTHORIZED] INVALID PULSAR CREDENTIALS</div>

        <div id="nB1bHNhciJbMl0" class="Tm90aGluZyB0byBiZSBmb3VuZCBoZXJl hidden">
          This page holds the secret to find credentials
          <br />
          To get alpha tickets you need to find them!
        </div>
      </section>
      <a href="https://twitter.com/pulsarfinance" target="_blank" class="twitter-logo">
        <svg viewBox="0 0 23.88 19.35">
          <defs>
            <style>
              .b {
                fill: #ff2e79;
              }
            </style>
          </defs>
          <path
            class="b"
            d="M23.86,2.29c-.88,.39-1.82,.65-2.82,.77,1.01-.61,1.79-1.57,2.16-2.71-.95,.56-2,.97-3.11,1.19-.89-.95-2.16-1.54-3.57-1.54-2.71,0-4.9,2.19-4.9,4.88,0,.38,.05,.75,.13,1.11C7.68,5.79,4.07,3.84,1.65,.89c-.42,.72-.66,1.57-.66,2.46,0,1.69,.86,3.19,2.18,4.07-.8-.03-1.56-.25-2.22-.61v.06c0,2.37,1.69,4.34,3.93,4.79-.41,.11-.84,.17-1.29,.17-.32,0-.62-.03-.92-.09,.62,1.94,2.43,3.35,4.58,3.4-1.68,1.31-3.79,2.09-6.08,2.09-.4,0-.78-.02-1.17-.07,2.17,1.38,4.74,2.19,7.51,2.19,9.01,0,13.94-7.45,13.94-13.9,0-.21,0-.42-.02-.63,.96-.68,1.79-1.55,2.45-2.53"
          />
        </svg>
        @PulsarFinance
      </a>
    </div>

    <script id="">
      var $ = function (id) {
        return document.getElementById(id)
      }
      const speed = 25
      var trollTexts = [
        'Where did the code go?',
        'Click me',
        'Too slow',
        'Secret code here',
        'You need to be faster',
        'Not good enough',
        'Are you even trying?',
        'No clicky no alpha',
      ]
      var text = $('V0rInB1bHNhciJbNV0rI')
      var bait = $('InB1bHNhciJbM')
      var fullString = ' <ERROR: 401 [UNAUTHORIZED]> <INVALID PULSAR CREDENTIALS> '
      var interval = setInterval('shuffle(fullString)', speed)
      setTimeout(function () {
        $('nB1bHNhciJbMl0').classList.remove('hidden')
      }, 2 * speed * fullString.length * 0)
      setInterval(function () {
        var randElement = trollTexts[Math.floor(Math.random() * trollTexts.length)]
        bait.innerHTML = randElement
        bait.style.top = parseInt(Math.random() * 100).toString() + 'vh'
        bait.style.left = parseInt(Math.random() * 80).toString() + 'vw'
        bait.classList.remove('hidden')
        setTimeout(function () {
          bait.classList.add('hidden')
        }, 400)
      }, 3000)

      var t = 0
      var o = 0.5
      function shuffle(str) {
        var calc
        var caps = str.toUpperCase()
        var char = '1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ'
        for (n = 0; n < caps.length; n++) {
          calc = Math.floor(Math.random() * char.length)
          if (n == 0) text.innerHTML = t >= 0 ? caps.charAt(0) : char.charAt(calc)
          if (n >= 1) text.innerHTML += t >= 0 + n * 2 ? caps.charAt(n) : char.charAt(calc)
        }
        o += 1 / (0 + caps.length * 2)
        t++
        if (t > caps.length * 2) clearInterval(interval)
      }
    </script>
  </body>
</html>

`

export default authHtml
