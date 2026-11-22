/* ============================================================================
   TypeBound — data helpers for the Home dashboard and Profile page.
   Everything here reads the signed-in player's OWN saved runs (the `scores` table)
   and their own `profiles` row. The database enforces ownership (row-level security),
   so these queries can only ever return the caller's own data.
   ============================================================================ */
(function () {
  var A = window.CR_AUTH;

  function client() {
    if (!A || !A.client) throw new Error('not configured');
    return A.client;
  }
  function unwrap(r) { if (r.error) throw r.error; return r.data; }

  var DATA = {
    // totals per duration, computed in the database: [{duration, runs, best_wpm, best_accuracy, accuracy_sum, total_seconds, last_run_at}]
    myStats: function () {
      return Promise.resolve().then(function () {
        return client().rpc('my_stats').then(unwrap);
      }).then(function (rows) { return rows || []; });
    },
    // the player's own profile row: {username, created_at} (or null)
    myProfile: function (userId) {
      return Promise.resolve().then(function () {
        return client().from('profiles').select('username,created_at').eq('id', userId).maybeSingle().then(unwrap);
      });
    },
    // newest-first list of the player's completed runs
    recentRuns: function (userId, limit) {
      return Promise.resolve().then(function () {
        return client().from('scores').select('duration,wpm,accuracy,created_at')
          .eq('user_id', userId).order('created_at', { ascending: false }).limit(limit || 10).then(unwrap);
      }).then(function (rows) { return rows || []; });
    },

    // Combine the per-duration rows into overall numbers.
    //  - bestWpm: highest WPM of any run (bestDuration says which test it was set in)
    //  - avgAccuracy: the plain average of every completed run's accuracy (sum of accuracies / number of runs)
    //  - totalSeconds: sum of the lengths of all completed runs
    summarize: function (rows) {
      var out = { runs: 0, bestWpm: null, bestDuration: null, avgAccuracy: null, totalSeconds: 0, byDuration: {} };
      var accSum = 0;
      (rows || []).forEach(function (r) {
        var runs = Number(r.runs) || 0;
        out.byDuration[r.duration] = {
          runs: runs, bestWpm: r.best_wpm, bestAccuracy: r.best_accuracy,
          avgAccuracy: runs ? Number(r.accuracy_sum) / runs : null
        };
        out.runs += runs;
        accSum += Number(r.accuracy_sum) || 0;
        out.totalSeconds += Number(r.total_seconds) || 0;
        if (out.bestWpm === null || r.best_wpm > out.bestWpm) { out.bestWpm = r.best_wpm; out.bestDuration = r.duration; }
      });
      if (out.runs > 0) out.avgAccuracy = accSum / out.runs;
      return out;
    }
  };

  var FORMAT = {
    // 45 -> "45s", 150 -> "2m 30s", 4320 -> "1h 12m"
    duration: function (sec) {
      sec = Math.round(sec);
      if (sec < 60) return sec + 's';
      var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
      if (h > 0) return h + 'h ' + m + 'm';
      return s ? m + 'm ' + s + 's' : m + 'm';
    },
    percent: function (n) { return n === null || n === undefined ? '\u2014' : (Math.round(n * 10) / 10).toFixed(1) + '%'; },
    date: function (iso) { return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); },
    monthYear: function (iso) { return new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }); },
    ago: function (iso) {
      var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
      if (s < 60) return 'just now';
      if (s < 3600) return Math.floor(s / 60) + 'm ago';
      if (s < 86400) return Math.floor(s / 3600) + 'h ago';
      if (s < 7 * 86400) return Math.floor(s / 86400) + 'd ago';
      return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
  };

  // ---------- Account EXP + levels (all numbers come from the database; nothing is calculated here) ----------
  // my_progress() -> { exp, level, level_start, next_level_at, exp_into_level, exp_for_level, max_level }
  DATA.myProgress = function () {
    return Promise.resolve().then(function () { return client().rpc('my_progress').then(unwrap); });
  };
  var PKEY = function (uid) { return 'tb_progress_v1_' + uid; };
  // last known progress, so the header can show a level instantly while the fresh value loads
  DATA.cachedProgress = function (uid) {
    try { var v = localStorage.getItem(PKEY(uid)); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  };
  // remember + tell every part of the page (header, results, profile) that the progress changed
  DATA.publishProgress = function (uid, p) {
    if (!p) return;
    try { localStorage.setItem(PKEY(uid), JSON.stringify(p)); } catch (e) {}
    window.dispatchEvent(new CustomEvent('tb:progress', { detail: p }));
  };
  // one unique id per finished run: sending the same run twice can only ever pay once
  DATA.newMatchId = function () {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  };
  // Saves a finished run AND awards EXP. The server validates the run and calculates the EXP;
  // this call can't ask for a particular amount.
  DATA.submitRun = function (row) {
    return Promise.resolve().then(function () {
      return client().rpc('submit_run', {
        p_match_id: row.match_id || DATA.newMatchId(),
        p_duration: row.duration, p_wpm: row.wpm, p_accuracy: row.accuracy,
        p_correct_words: row.correct_words || 0, p_mistakes: row.mistakes || 0
      }).then(unwrap);
    });
  };
  // runs waiting in the retry queue (auth.js) are now saved through submit_run as well
  if (A) {
    A.saveScore = function (row) {
      return DATA.submitRun(row).then(function (res) {
        if (res && res.accepted && res.progress && res.progress.after && row.user_id) DATA.publishProgress(row.user_id, res.progress.after);
        return true;
      });
    };
  }

  FORMAT.number = function (n) { return Number(n).toLocaleString('en-US'); };
  // "8,450 / 8,600 EXP to next level"   or   "Max level · 72,500 EXP"
  FORMAT.progressText = function (p) {
    if (!p) return '';
    if (p.max_level) return 'Max level \u00b7 ' + FORMAT.number(p.exp) + ' EXP';
    return FORMAT.number(p.exp_into_level) + ' / ' + FORMAT.number(p.exp_for_level) + ' EXP to next level';
  };
  FORMAT.progressPercent = function (p) {
    if (!p) return 0;
    if (p.max_level) return 100;
    return Math.max(0, Math.min(100, p.exp_into_level / p.exp_for_level * 100));
  };

  // ---------- public result links (privacy switch) ----------
  // true when the player allows their results to be shared publicly (the default)
  DATA.mySharing = function (uid) {
    return Promise.resolve().then(function () {
      return client().from('profiles').select('public_results').eq('id', uid).maybeSingle().then(unwrap);
    }).then(function (row) { return row ? row.public_results !== false : true; });
  };
  DATA.setPublicSharing = function (enabled) {
    return Promise.resolve().then(function () {
      return client().rpc('set_public_sharing', { p_enabled: !!enabled }).then(unwrap);
    });
  };

  window.TB_DATA = DATA;
  window.TB_FORMAT = FORMAT;
})();
