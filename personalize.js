/* 极光圣诞 · 个性化祝福（老婆专属） */
(function () {
  var NAME = "老婆";
  var MESSAGE = "陪你的第四年，还会有更久";

  try {
    var setIfAbsent = function (key, value) {
      var ok = false;
      try {
        var cur = localStorage.getItem(key);
        if (cur) { var v = JSON.parse(cur); ok = (v !== null && v !== ''); }
      } catch (e) { ok = false; }
      if (!ok) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
    };
    setIfAbsent('aurora-noel:name', NAME);
    setIfAbsent('aurora-noel:message', MESSAGE);
  } catch (e) {}
})();
