/* ShiftSage SOP matcher.
   Deterministic keyword and light semantic matching. No network calls. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ShiftSageEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var STOP = new Set(
    ("how the do we a an what is are was were be for to of our in on it its my can i you your does did " +
      "long much many should when where why who please me with from this that have has or and if about " +
      "into over under per not just get got will would could the them they their there").split(" ")
  );

  /* Collapse obvious variants so "proofing" can meet "proof" and "steamed" can meet "steam". */
  var SYN = {
    proofing: "proof",
    prove: "proof",
    proved: "proof",
    rising: "proof",
    risen: "proof",
    nuts: "nut",
    peanut: "nut",
    peanuts: "nut",
    pinenut: "nut",
    pinenuts: "nut",
    temperature: "temp",
    temperatures: "temp",
    temps: "temp",
    fahrenheit: "temp",
    celsius: "temp",
    degrees: "temp",
    steaming: "steam",
    steamed: "steam",
    opening: "open",
    closing: "close",
    handwashing: "handwash",
    allergens: "allergy",
    allergen: "allergy",
    allergic: "allergy",
    sanitizer: "sanitize",
    sanitise: "sanitize",
    catering: "cater",
    sundays: "sunday",
    weekends: "weekend",
    passwords: "password",
    loaves: "loaf",
    buns: "bun"
  };

  function normToken(word) {
    var w = String(word || "").toLowerCase();
    if (!w) return "";
    if (SYN[w]) return SYN[w];
    if (w.length > 4 && w.endsWith("ing")) {
      var stemIng = w.slice(0, -3);
      if (SYN[stemIng]) return SYN[stemIng];
    }
    if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) {
      var singular = w.slice(0, -1);
      if (SYN[singular]) return SYN[singular];
      return singular;
    }
    return w;
  }

  function tokens(text) {
    var raw = String(text || "")
      .toLowerCase()
      .replace(/°/g, " ")
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/-/g, " ");
    var out = new Set();
    raw.split(/\s+/).forEach(function (word) {
      if (!word) return;
      if (/^\d+$/.test(word)) {
        out.add(word);
        return;
      }
      if (word.length < 3 || STOP.has(word)) return;
      out.add(normToken(word));
    });
    return out;
  }

  var SAFETY_RE =
    /\b(allergen|allergens|allergy|allergic|nut|nuts|peanut|peanuts|dairy|gluten|celiac|shellfish|sesame|cross[-\s]?contamin\w*|food\s*safety|temperature|temperatures|temp|temps|fahrenheit|celsius|saniti[sz]\w*|hand\s?wash\w*|cold[-\s]?hold\w*|hot[-\s]?hold\w*|danger\s*zone|how\s+hot|too\s+hot)\b/i;

  /* If the crew is asking for a policy the SOP text never mentions, do not bluff with a nearby recipe. */
  var POLICY_WORDS = [
    "wifi",
    "password",
    "discount",
    "cater",
    "upcharge",
    "weekend",
    "sunday",
    "uniform",
    "schedule",
    "payday",
    "half",
    "promo",
    "coupon"
  ];

  function phraseHit(questionTokens, phrase) {
    var parts = tokens(phrase);
    if (!parts.size) return false;
    var ok = true;
    parts.forEach(function (part) {
      if (!questionTokens.has(part)) ok = false;
    });
    return ok;
  }

  function sopHaystack(sop) {
    var blob =
      sop.title +
      " " +
      (sop.keywords || []).join(" ") +
      " " +
      (sop.sections || [])
        .map(function (section) {
          return section.heading + " " + section.body;
        })
        .join(" ");
    return tokens(blob);
  }

  function scoreSop(sop, question, qTokens) {
    var score = 0;
    var hits = 0;
    (sop.keywords || []).forEach(function (phrase) {
      if (phraseHit(qTokens, phrase)) {
        score += phrase.trim().split(/\s+/).length > 1 ? 16 : 12;
        hits += 1;
      } else {
        tokens(phrase).forEach(function (t) {
          if (qTokens.has(t)) score += 2;
        });
      }
    });
    tokens(sop.title).forEach(function (t) {
      if (qTokens.has(t)) score += 4;
    });
    var sectionBonus = 0;
    (sop.sections || []).forEach(function (section) {
      tokens(section.heading).forEach(function (t) {
        if (qTokens.has(t)) sectionBonus += 3;
      });
      tokens(section.body).forEach(function (t) {
        if (qTokens.has(t)) sectionBonus += 1;
      });
    });
    score += Math.min(sectionBonus, 10);

    var hay = sopHaystack(sop);
    var asked = POLICY_WORDS.filter(function (word) {
      return qTokens.has(normToken(word));
    });
    if (asked.length) {
      var covered = asked.filter(function (word) {
        return hay.has(normToken(word));
      });
      if (!covered.length) {
        score = Math.min(score, 4);
        hits = 0;
      }
    }
    return { score: score, hits: hits };
  }

  function bestSection(sop, qTokens) {
    var best = (sop.sections && sop.sections[0]) || { id: "overview", heading: "Overview", body: "" };
    var bestScore = -1;
    (sop.sections || []).forEach(function (section) {
      var s = 0;
      tokens(section.heading).forEach(function (t) {
        if (qTokens.has(t)) s += 5;
      });
      tokens(section.body).forEach(function (t) {
        if (qTokens.has(t)) s += 1;
      });
      if (s > bestScore) {
        bestScore = s;
        best = section;
      }
    });
    return best;
  }

  function matchingRule(sop, qTokens) {
    var found = null;
    (sop.replies || []).forEach(function (rule) {
      var ok = (rule.all || []).every(function (phrase) {
        return phraseHit(qTokens, phrase);
      });
      if (!ok) return;
      if (!found || (rule.all || []).length >= (found.all || []).length) found = rule;
    });
    return found;
  }

  function trimBody(text) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= 460) return clean;
    var slice = clean.slice(0, 460);
    var cut = slice.lastIndexOf(". ");
    return (cut > 160 ? slice.slice(0, cut + 1) : slice.trim()) + "…";
  }

  function questionIsSafety(question) {
    return SAFETY_RE.test(String(question || ""));
  }

  function answer(question, sops) {
    var q = String(question || "").trim();
    if (!q) {
      return { answered: false, empty: true, safety: false, question: "" };
    }
    var qTokens = tokens(q);
    var winner = null;
    var winnerMeta = { score: 0, hits: 0 };
    (sops || []).forEach(function (sop) {
      var meta = scoreSop(sop, q, qTokens);
      if (!winner || meta.score > winnerMeta.score) {
        winner = sop;
        winnerMeta = meta;
      }
    });
    var confident = winner && winnerMeta.score >= 12 && (winnerMeta.hits >= 1 || winnerMeta.score >= 20);
    var safety = questionIsSafety(q) || !!(confident && winner && (winner.safety || winner.allergen));
    if (!confident) {
      return {
        answered: false,
        question: q,
        safety: questionIsSafety(q),
        reason: "no-match",
        score: winnerMeta.score
      };
    }
    var rule = matchingRule(winner, qTokens);
    var section = bestSection(winner, qTokens);
    if (rule && rule.section) {
      var named = (winner.sections || []).find(function (item) {
        return item.heading === rule.section;
      });
      if (named) section = named;
    }
    return {
      answered: true,
      question: q,
      say: rule && rule.say ? rule.say : trimBody(section.body),
      sopId: winner.id,
      sopTitle: winner.title,
      sectionId: section.id,
      sectionHeading: section.heading,
      citation: winner.title + " → " + section.heading,
      safety: safety,
      category: winner.category,
      score: winnerMeta.score
    };
  }

  return {
    answer: answer,
    tokens: tokens,
    questionIsSafety: questionIsSafety
  };
});
