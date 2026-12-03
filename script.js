(function () {
  "use strict";

  var VCARD_FILENAME = "Dra_Sandra_Brito_INSP.vcf";
  // Opcional: defina aqui o URL público final do cartão caso teste localmente via file://
  var CARD_PUBLIC_URL = "";

  var toastTimer = null;

  function showToast(message) {
    var toastEl = document.getElementById("toast");
    if (!toastEl) return;

    toastEl.textContent = message;
    toastEl.classList.add("is-visible");

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 3000);
  }

  function buildVCard() {
    var lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N;CHARSET=UTF-8:Brito;Sandra;;Dra.;",
      "FN;CHARSET=UTF-8:Dra. Sandra Brito",
      "ORG;CHARSET=UTF-8:Instituto Nacional de Saúde Pública (INSP)",
      "TITLE;CHARSET=UTF-8:Presidente do Conselho Diretivo do INSP",
      "TEL;TYPE=CELL,VOICE,PREF:+2389242437",
      "TEL;TYPE=CELL,VOICE:+2385176645",
      "TEL;TYPE=WORK,VOICE:+2382612167",
      "EMAIL;TYPE=WORK,INTERNET:sandra.h.brito@insp.gov.cv",
      "URL:https://www.insp.gov.cv",
      "ADR;TYPE=WORK;CHARSET=UTF-8:;;Largo do Desastre da Assistência\\, Chã de Areia\\, CP Nº 719;Cidade da Praia;;;Cabo Verde",
      "NOTE;CHARSET=UTF-8:Médica especialista em Saúde Pública | Mestre em Epidemiologia de Campo | Doutoranda em Saúde Internacional",
      "REV:" + new Date().toISOString(),
      "END:VCARD"
    ];

    return lines.join("\r\n");
  }

  function downloadVCard() {
    var vcardContent = buildVCard();
    var blob = new Blob([vcardContent], { type: "text/vcard;charset=utf-8" });
    var url = URL.createObjectURL(blob);

    var link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", VCARD_FILENAME);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);

    showToast("A descarregar contacto (Dra_Sandra_Brito_INSP.vcf)...");
  }

  function getShareableUrl() {
    if (CARD_PUBLIC_URL) {
      return CARD_PUBLIC_URL;
    }
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      return window.location.href.split("#")[0];
    }
    return "";
  }

  function renderQRCode() {
    var qrContainer = document.getElementById("qrcode");
    if (!qrContainer) return;

    var targetUrl = getShareableUrl();
    if (!targetUrl) {
      qrContainer.innerHTML =
        '<p class="qr-fallback-text">Aloje a página (Netlify / GitHub Pages) para gerar o QR Code deste cartão.</p>';
      return;
    }

    if (typeof window.QRCode === "function") {
      qrContainer.innerHTML = "";
      new window.QRCode(qrContainer, {
        text: targetUrl,
        width: 136,
        height: 136,
        colorDark: "#0F172A",
        colorLight: "#FFFFFF",
        correctLevel: window.QRCode.CorrectLevel.M
      });
      return;
    }

    // Fallback caso a CDN do qrcodejs não esteja acessível
    qrContainer.innerHTML =
      '<p class="qr-fallback-text">Não foi possível carregar o gerador de QR Code offline.</p>';
  }

  function shareDigitalCard() {
    var shareUrl = getShareableUrl();
    if (!shareUrl) {
      showToast("Aloje a página online para partilhar a ligação do cartão.");
      return;
    }

    var shareData = {
      title: "Dra. Sandra Brito — Presidente do INSP",
      text: "Cartão de Visita Digital Institucional da Presidente do Conselho Diretivo do INSP (Cabo Verde).",
      url: shareUrl
    };

    if (navigator.share) {
      navigator.share(shareData).catch(function (err) {
        if (err && err.name !== "AbortError") {
          copyToClipboard(shareUrl);
        }
      });
      return;
    }

    copyToClipboard(shareUrl);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast("Ligação do cartão copiada para partilha!");
        },
        function () {
          showToast("Partilhe o endereço: " + text);
        }
      );
      return;
    }

    showToast("Partilhe o endereço: " + text);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var saveBtn = document.getElementById("save-vcard-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", downloadVCard);
    }

    var shareBtn = document.getElementById("share-card-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", shareDigitalCard);
    }

    renderQRCode();
  });
})();
