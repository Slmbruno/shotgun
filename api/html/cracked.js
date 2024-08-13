const crackedHtml = `<html lang="en">


  <head>


    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />


    <title>PULSAR LANDING SECRET PAGE</title>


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

      a {
        color: rgb(255, 75, 148);
      }

      html,
      body {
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
        opacity: 0.1;
        position: fixed;
        width: 100%;
        height: 100%;
        background-repeat: no-repeat;
        background-size: contain;
        top: 0px;
        right: 0px;
        background-position: center;
        background-image: url(/pulsar-background.svg);
      }

      .err {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        min-height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }

      .err #str {
        align-self: center;
        text-align: center;
        width: 643px;
        line-height: 3rem;
        color: #fff;
        font-size: 2.5rem;
      }

      .err .credits {
        font-size: 14px;
        color: rgb(100, 100, 200);
      }

      @media (max-width: 968px) {
        .err #str {
          width: 80%;
          font-size: 4.83vw;
          line-height: 6.5vw;
        }
      }
    </style>


  </head>


  <body translate="no">


    <div class="background-logo"></div>


    <section class="err">


      <div id="str"> Congratulations </div>


      <div
        style="display: flex; justify-content: center; align-items: center; flex-direction: column"
      >


        <span style="font-size: 1.5rem; margin-top: 10px"> User: Cracker </span>


        <span style="font-size: 1.5rem; margin-top: 5px; margin-bottom: 10px">
           Pass: YouAreAwesome
        </span>


        <span class="credits">
           Made by
          <a href="https://t.me/pulsarmonkey">@PulsarMonkey</a>
           for developers
        </span>


      </div>


    </section>


  </body>


</html>
`

export default crackedHtml
