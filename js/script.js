
(function(){
  "use strict";

  /* ---------------------------------------------------------
     ROUTER — hash based, one <main class="page"> per route
     --------------------------------------------------------- */
  var routes = ["home","included","audiences","about","results","contact","privacy","terms","refund"];

  function showPage(id){
    if(routes.indexOf(id) === -1) id = "home";
    routes.forEach(function(r){
      var el = document.getElementById("page-"+r);
      if(el) el.classList.toggle("active", r === id);
    });
    document.querySelectorAll("[data-link]").forEach(function(a){
      a.classList.toggle("active", a.getAttribute("data-link") === id);
    });
    window.scrollTo({top:0, behavior:"instant" in window ? "instant" : "auto"});
    // re-trigger reveal animations for the newly shown page
    requestAnimationFrame(revealCheck);
    closeMobileNav();
  }

  function routeFromHash(){
    var h = (window.location.hash || "#home").replace("#","");
    showPage(h);
  }

  window.addEventListener("hashchange", routeFromHash);
  document.addEventListener("DOMContentLoaded", routeFromHash);

  /* ---------------------------------------------------------
     NAV — scroll shadow + mobile burger
     --------------------------------------------------------- */
  var nav = document.getElementById("siteNav");
  var burger = document.getElementById("burger");
  var navLinks = document.getElementById("navLinks");
  var toTop = document.getElementById("toTop");

  function closeMobileNav(){
    navLinks.classList.remove("open");
    burger.classList.remove("open");
  }
  burger.addEventListener("click", function(){
    navLinks.classList.toggle("open");
    burger.classList.toggle("open");
  });
  navLinks.querySelectorAll("a").forEach(function(a){
    a.addEventListener("click", closeMobileNav);
  });

  window.addEventListener("scroll", function(){
    nav.classList.toggle("scrolled", window.scrollY > 30);
    toTop.classList.toggle("show", window.scrollY > 500);
  });
  toTop.addEventListener("click", function(){
    window.scrollTo({top:0, behavior:"smooth"});
  });

  /* ---------------------------------------------------------
     REVEAL ON SCROLL
     --------------------------------------------------------- */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, {threshold:0.12}) : null;

  function revealCheck(){
    var activePage = document.querySelector(".page.active");
    if(!activePage) return;
    activePage.querySelectorAll(".reveal:not(.in)").forEach(function(el){
      if(io){ io.observe(el); }
      else { el.classList.add("in"); }
    });
  }
  document.addEventListener("DOMContentLoaded", revealCheck);

  /* ---------------------------------------------------------
     ANIMATED COUNTERS (hero stats)
     --------------------------------------------------------- */
  function animateCount(el){
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = target === 6400 ? "$" : "";
    var duration = 1400;
    var start = null;
    function step(ts){
      if(!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var val = Math.floor(eased * target);
      el.textContent = prefix + val.toLocaleString() + suffix;
      if(progress < 1){ requestAnimationFrame(step); }
      else { el.textContent = prefix + target.toLocaleString() + suffix; }
    }
    requestAnimationFrame(step);
  }
  var countEls = document.querySelectorAll("[data-count]");
  if("IntersectionObserver" in window){
    var countIO = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, {threshold:0.4});
    countEls.forEach(function(el){ countIO.observe(el); });
  } else {
    countEls.forEach(animateCount);
  }

  /* ---------------------------------------------------------
     FAQ ACCORDION
     --------------------------------------------------------- */
  document.querySelectorAll(".faq-q").forEach(function(btn){
    btn.addEventListener("click", function(){
      var item = btn.closest(".faq-item");
      var wasOpen = item.classList.contains("open");
      item.parentElement.querySelectorAll(".faq-item").forEach(function(i){ i.classList.remove("open"); });
      if(!wasOpen) item.classList.add("open");
    });
  });

  /* ---------------------------------------------------------
     FORM VALIDATION + FAKE SUBMIT
     --------------------------------------------------------- */
  function isValidEmail(v){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function wireLeadForm(formId, msgId){
    var form = document.getElementById(formId);
    if(!form) return;
    var msg = document.getElementById(msgId);
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var nameField = form.querySelector('input[name="name"]');
      var emailField = form.querySelector('input[name="email"]');
      var ok = true;

      [nameField, emailField].forEach(function(f){ f.closest(".field").classList.remove("error"); });

      if(!nameField.value.trim()){
        nameField.closest(".field").classList.add("error");
        ok = false;
      }
      if(!isValidEmail(emailField.value.trim())){
        emailField.closest(".field").classList.add("error");
        ok = false;
      }
      if(!ok) return;

      var btn = form.querySelector('button[type="submit"]');
      var originalText = btn.textContent;
      btn.setAttribute("disabled","disabled");
      btn.textContent = "Sending...";

      // Simulated submission — wire this up to your email provider / backend.
      setTimeout(function(){
        msg.classList.add("show");
        btn.textContent = "Sent!";
        form.querySelectorAll("input").forEach(function(i){ i.value = ""; });
        setTimeout(function(){
          btn.removeAttribute("disabled");
          btn.textContent = originalText;
        }, 2200);
      }, 700);
    });
  }

  wireLeadForm("homeLeadForm", "hlfMsg");
  wireLeadForm("contactLeadForm", "clfMsg");

  var msgForm = document.getElementById("contactMsgForm");
  if(msgForm){
    var msgOut = document.getElementById("cmfMsg");
    msgForm.addEventListener("submit", function(e){
      e.preventDefault();
      var name = msgForm.querySelector('input[name="name"]');
      var email = msgForm.querySelector('input[name="email"]');
      var message = msgForm.querySelector('textarea[name="message"]');
      var ok = true;
      [name, email, message].forEach(function(f){ f.closest(".field").classList.remove("error"); });

      if(!name.value.trim()){ name.closest(".field").classList.add("error"); ok = false; }
      if(!isValidEmail(email.value.trim())){ email.closest(".field").classList.add("error"); ok = false; }
      if(!message.value.trim() || message.value.trim().length < 5){ message.closest(".field").classList.add("error"); ok = false; }
      if(!ok) return;

      var btn = msgForm.querySelector('button[type="submit"]');
      var originalText = btn.textContent;
      btn.setAttribute("disabled","disabled");
      btn.textContent = "Sending...";

      setTimeout(function(){
        msgOut.classList.add("show");
        btn.textContent = "Sent!";
        msgForm.reset();
        setTimeout(function(){
          btn.removeAttribute("disabled");
          btn.textContent = originalText;
        }, 2200);
      }, 700);
    });
  }

})();
