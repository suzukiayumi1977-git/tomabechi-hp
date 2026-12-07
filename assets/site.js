(function () {
  "use strict";

  var data = window.CLINIC_DATA;
  if (!data) {
    console.error("サイト設定を読み込めません。assets/site-data.js を確認してください。");
    var main = document.querySelector("main");
    if (main) {
      var errorNotice = document.createElement("p");
      errorNotice.className = "data-error";
      errorNotice.setAttribute("role", "alert");
      errorNotice.textContent = "サイト情報を読み込めません。時間をおいて再度ご確認ください。";
      main.prepend(errorNotice);
    }
    return;
  }

  document.querySelectorAll("[data-clinic-name]").forEach(function (element) {
    element.textContent = data.name;
  });
  document.querySelectorAll("[data-appointment]").forEach(function (element) {
    element.textContent = data.appointment.status;
  });

  document.querySelectorAll("[data-phone-link]").forEach(function (element) {
    element.setAttribute("href", "tel:" + data.phone.tel);
  });
  document.querySelectorAll("[data-phone-number]").forEach(function (element) {
    element.textContent = data.phone.display;
  });

  document.querySelectorAll("[data-address]").forEach(function (element) {
    element.textContent = [data.address.postalCode].concat(data.address.lines).join("\n");
  });

  document.querySelectorAll("[data-practitioner-photo]").forEach(function (element) {
    element.setAttribute("src", data.practitioner.photo);
    element.alt = data.practitioner.name
      ? "施術者の写真：" + data.practitioner.name
      : "施術者の写真。氏名・資格等の紹介情報は未確認です。";
  });

  document.querySelectorAll("[data-practitioner-status]").forEach(function (element) {
    var details = [data.practitioner.name, data.practitioner.qualifications, data.practitioner.profile]
      .filter(Boolean);
    element.textContent = details.length
      ? details.join(" / ")
      : "氏名・資格・経歴は未確認のため掲載していません。";
  });

  document.querySelectorAll("[data-map-link]").forEach(function (element) {
    element.setAttribute(
      "href",
      "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(data.address.mapQuery)
    );
  });
  document.querySelectorAll("[data-map-embed]").forEach(function (element) {
    element.setAttribute(
      "src",
      "https://maps.google.com/maps?q=" + encodeURIComponent(data.address.mapQuery) + "&output=embed"
    );
  });

  if (data.publicBaseUrl) {
    var canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = new URL(window.location.pathname, data.publicBaseUrl).href;
  }

  document.querySelectorAll("[data-home-service-note]").forEach(function (element) {
    element.textContent = Array.isArray(data.services) && data.services.length
      ? "掲載内容は院から提供された情報です。詳細は施術案内をご覧ください。"
      : "対応する施術・症状は未確認のため、現在は掲載していません。";
  });

  document.querySelectorAll("[data-hours-preview]").forEach(function (container) {
    container.replaceChildren();
    data.hours.rows.forEach(function (row) {
      var line = document.createElement("p");
      var label = document.createElement("strong");
      var value = document.createElement("span");
      label.textContent = row.day;
      value.textContent = row.note ? row.hours + "（" + row.note + "）" : row.hours;
      line.append(label, value);
      container.appendChild(line);
    });
    var closed = document.createElement("p");
    var closedLabel = document.createElement("strong");
    var closedValue = document.createElement("span");
    closedLabel.textContent = "休診日";
    closedValue.textContent = data.hours.closed;
    closed.append(closedLabel, closedValue);
    container.appendChild(closed);
  });

  document.querySelectorAll("[data-quick-hours]").forEach(function (container) {
    container.replaceChildren();
    data.hours.rows.forEach(function (row) {
      var line = document.createElement("span");
      line.textContent = row.day + " " + row.hours + (row.note ? "（" + row.note + "）" : "");
      container.appendChild(line);
    });
  });
  document.querySelectorAll("[data-quick-closed]").forEach(function (element) {
    element.textContent = data.hours.closed;
  });

  document.querySelectorAll("[data-hours-table]").forEach(function (table) {
    var body = table.querySelector("tbody");
    if (!body) {
      return;
    }
    body.replaceChildren();
    data.hours.rows.forEach(function (row) {
      var tr = document.createElement("tr");
      [row.day, row.hours, row.note || "—"].forEach(function (value) {
        var cell = document.createElement("td");
        cell.textContent = value;
        tr.appendChild(cell);
      });
      body.appendChild(tr);
    });
  });

  document.querySelectorAll("[data-service-list]").forEach(function (container) {
    container.replaceChildren();
    if (!Array.isArray(data.services) || !data.services.length) {
      var notice = document.createElement("div");
      notice.className = "unconfirmed-panel";
      var label = document.createElement("span");
      label.className = "status-label";
      label.textContent = "確認中";
      var heading = document.createElement("h2");
      heading.textContent = "施術内容・対応症状は未確認です";
      var message = document.createElement("p");
      message.textContent = "院で行っている施術や対応する症状について、確認できる情報がありません。誤った案内を避けるため、内容は掲載していません。";
      notice.append(label, heading, message);
      container.appendChild(notice);
      return;
    }
    data.services.forEach(function (service) {
      var article = document.createElement("article");
      article.className = "service-entry";
      var heading = document.createElement("h2");
      heading.textContent = service.name;
      article.appendChild(heading);
      [
        ["対象となる症状・悩み", service.target],
        ["施術内容", service.method || service.description],
        ["施術の流れ", service.flow],
        ["保険適用の可否・条件", service.insurance],
        ["注意事項", service.caution]
      ].forEach(function (entry) {
        var section = document.createElement("p");
        var label = document.createElement("strong");
        label.textContent = entry[0] + "：";
        section.appendChild(label);
        section.appendChild(document.createTextNode(" " + (entry[1] || data.unknownNotice)));
        article.appendChild(section);
      });
      container.appendChild(article);
    });
  });

  document.querySelectorAll("[data-fee-rows]").forEach(function (body) {
    body.replaceChildren();
    [
      ["健康保険適用の施術", data.fees.insurance],
      ["自費施術", data.fees.privateTreatment],
      ["初診料", data.fees.initialFee],
      ["再診料", data.fees.followUpFee],
      ["その他の追加料金", data.fees.otherFees]
    ].forEach(function (entry) {
      var row = document.createElement("tr");
      var heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = entry[0];
      var value = document.createElement("td");
      if (entry[1] === null || entry[1] === undefined || entry[1] === "") {
        var chip = document.createElement("span");
        chip.className = "unknown-chip";
        chip.textContent = "未確認";
        value.append(chip);
      } else {
        value.textContent = entry[1];
      }
      row.append(heading, value);
      body.appendChild(row);
    });
  });

  document.querySelectorAll("[data-fee-status]").forEach(function (element) {
    var fees = [data.fees.insurance, data.fees.privateTreatment, data.fees.initialFee, data.fees.followUpFee, data.fees.otherFees];
    element.textContent = fees.some(function (value) { return value !== null && value !== undefined && value !== ""; })
      ? "確認できている料金情報を掲載しています。詳細はお電話でご確認ください。"
      : "料金情報は未確認です。金額を推測して掲載することは避けています。受診前にお電話でご確認ください。";
  });
  document.querySelectorAll("[data-insurance-note]").forEach(function (element) {
    element.textContent = data.fees.insuranceConditions || "当院での保険の取り扱いと適用条件は確認できていないため、具体的な説明を掲載していません。症状や負傷の状況によって取り扱いが異なる場合があります。慢性的な肩こり・腰痛などについても、保険適用になると誤認させる案内はしていません。詳細は院に直接ご確認ください。";
  });

  document.querySelectorAll("[data-first-visit-rows]").forEach(function (body) {
    body.replaceChildren();
    [
      ["初診時の受付方法", data.firstVisit.reception],
      ["来院から施術までの流れ", data.firstVisit.flow],
      ["持ち物", data.firstVisit.belongings],
      ["保険証等の確認事項", data.firstVisit.insuranceDocuments],
      ["服装", data.firstVisit.clothing],
      ["所要時間の目安", data.firstVisit.duration],
      ["料金の目安", data.firstVisit.feeEstimate],
      ["来院前に確認しておく事項", data.firstVisit.preVisit]
    ].forEach(function (entry) {
      var row = document.createElement("tr");
      var heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = entry[0];
      var value = document.createElement("td");
      if (entry[1] === null || entry[1] === undefined || entry[1] === "") {
        var chip = document.createElement("span");
        chip.className = "unknown-chip";
        chip.textContent = "未確認";
        value.append(chip);
        value.appendChild(document.createTextNode(" 情報を確認できていないため記載していません。"));
      } else {
        value.textContent = entry[1];
      }
      row.append(heading, value);
      body.appendChild(row);
    });
  });

  document.querySelectorAll("[data-first-visit-status]").forEach(function (element) {
    var values = Object.values(data.firstVisit);
    element.textContent = values.some(function (value) { return value !== null && value !== undefined && value !== ""; })
      ? "確認できている初診情報を掲載しています。未確認の項目は表で明記しています。"
      : "受付方法・当日の流れは確認中です。公開情報では予約制と案内されていますが、初診時の具体的な手順は確認できていません。ご来院前にお電話でお問い合わせください。";
  });

  document.querySelectorAll("[data-access-rows]").forEach(function (body) {
    body.replaceChildren();
    [
      ["最寄り駅", data.access.nearestStation],
      ["最寄りバス停", data.access.nearestBusStop],
      ["駐車場・駐車可能台数", [data.access.parking, data.access.parkingSpaces].filter(Boolean).join(" / ")],
      ["車でのアクセス", data.access.drivingDirections],
      ["周辺の目印", data.access.landmarks]
    ].forEach(function (entry) {
      var row = document.createElement("tr");
      var heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = entry[0];
      var value = document.createElement("td");
      if (!entry[1]) {
        var chip = document.createElement("span");
        chip.className = "unknown-chip";
        chip.textContent = "未確認";
        value.append(chip);
        value.appendChild(document.createTextNode(" 情報を確認できていないため記載していません。"));
      } else {
        value.textContent = entry[1];
      }
      row.append(heading, value);
      body.appendChild(row);
    });
  });

  document.querySelectorAll("[data-hours-source]").forEach(function (element) {
    element.textContent = data.hours.sourceStatus;
  });
  document.querySelectorAll("[data-hours-updated]").forEach(function (element) {
    element.textContent = data.hours.updatedAt || "更新日：未確認";
  });

  document.querySelectorAll("[data-faq-list]").forEach(function (container) {
    container.replaceChildren();
    data.faq.forEach(function (item) {
      var details = document.createElement("details");
      details.className = "faq-item";
      var summary = document.createElement("summary");
      summary.textContent = item.question;
      var answer = document.createElement("p");
      answer.className = item.answer ? "faq-answer" : "faq-answer unconfirmed";
      answer.textContent = item.answer || data.unknownNotice;
      details.append(summary, answer);
      container.appendChild(details);
    });
  });

  document.querySelectorAll("[data-news-list]").forEach(function (container) {
    container.replaceChildren();
    if (!data.news.length) {
      var empty = document.createElement("p");
      empty.className = "unconfirmed-panel";
      empty.textContent = "お知らせの内容は未提供のため、現在掲載していません。";
      container.appendChild(empty);
      return;
    }
    data.news.slice().sort(function (a, b) {
      return b.date.localeCompare(a.date);
    }).forEach(function (item) {
      var article = document.createElement("article");
      article.className = "news-item";
      var date = document.createElement("time");
      date.dateTime = item.date;
      date.textContent = item.date;
      var category = document.createElement("span");
      category.className = "news-category";
      category.textContent = item.category || "お知らせ";
      var title = document.createElement("h2");
      var titleLink = document.createElement("a");
      titleLink.href = "news-detail.html?id=" + encodeURIComponent(item.id);
      titleLink.textContent = item.title;
      title.appendChild(titleLink);
      var text = document.createElement("p");
      text.textContent = item.summary || item.body;
      article.append(date, category, title, text);
      container.appendChild(article);
    });
  });

  document.querySelectorAll("[data-latest-news]").forEach(function (container) {
    container.replaceChildren();
    var latest = data.news.slice().sort(function (a, b) {
      return b.date.localeCompare(a.date);
    }).slice(0, 3);
    if (!latest.length) {
      var empty = document.createElement("p");
      empty.className = "unconfirmed-panel";
      empty.textContent = "お知らせの内容は未提供のため、現在掲載していません。";
      container.appendChild(empty);
      return;
    }
    latest.forEach(function (item) {
      var link = document.createElement("a");
      link.className = "latest-news-item";
      link.href = "news-detail.html?id=" + encodeURIComponent(item.id);
      var date = document.createElement("time");
      date.dateTime = item.date;
      date.textContent = item.date;
      var title = document.createElement("span");
      title.textContent = item.title;
      link.append(date, title);
      container.appendChild(link);
    });
  });

  document.querySelectorAll("[data-news-detail]").forEach(function (container) {
    container.replaceChildren();
    var id = new URLSearchParams(window.location.search).get("id");
    var item = data.news.find(function (entry) {
      return entry.id === id;
    });
    if (!item) {
      var empty = document.createElement("div");
      empty.className = "unconfirmed-panel";
      var heading = document.createElement("h2");
      heading.textContent = "お知らせを表示できません";
      var message = document.createElement("p");
      message.textContent = "指定された記事が見つからないか、お知らせの内容が未登録です。";
      empty.append(heading, message);
      container.appendChild(empty);
      return;
    }
    document.title = item.title + " | お知らせ | " + data.name;
    var description = document.querySelector('meta[name="description"]');
    if (description) {
      description.content = (item.summary || item.body).slice(0, 160);
    }
    var article = document.createElement("article");
    article.className = "news-detail";
    var date = document.createElement("time");
    date.dateTime = item.date;
    date.textContent = item.date;
    var category = document.createElement("span");
    category.className = "news-category";
    category.textContent = item.category || "お知らせ";
    var heading = document.createElement("h2");
    heading.textContent = item.title;
    var body = document.createElement("p");
    body.className = "news-detail-body";
    body.textContent = item.body;
    article.append(date, category, heading, body);
    if (item.image) {
      var image = document.createElement("img");
      image.src = item.image;
      image.alt = item.imageAlt || "";
      image.loading = "lazy";
      article.appendChild(image);
    }
    container.appendChild(article);
  });

  document.querySelectorAll("[data-line-link]").forEach(function (element) {
    if (data.lineUrl) {
      element.href = data.lineUrl;
      element.hidden = false;
    } else {
      element.hidden = true;
    }
  });
})();
