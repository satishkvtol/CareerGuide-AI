//  Detects which page is active and runs the matching module
const Page = {
  startingpage: () => !!document.getElementById("startbtn"),
  isPage1: () => !!document.getElementById("continueBtn"),
  isPage2: () => !!document.getElementById("continueInterest"),
  isPage3: () => !!document.getElementById("continueSkills"),
  isPage4: () => !!document.getElementById("careerList"),
};

//  PAGE 1 — Stage Selection
function initPage1() {
  const boxes = document.querySelectorAll(".box");
  const continueBtn = document.getElementById("continueBtn");

  let selectedClass = sessionStorage.getItem("selectedClass") || null;

  // Restore previous selection if user navigated back
  if (selectedClass) {
    const classSelection = document.querySelector(
      `[data-stage="${selectedClass}"]`,
    );
    if (classSelection) classSelection.classList.add("selected");
    continueBtn.classList.add("active");
  }

  boxes.forEach((box) => {
    box.addEventListener("click", () => {
      boxes.forEach((b) => b.classList.remove("selected"));
      box.classList.add("selected");
      selectedClass = box.getAttribute("data-stage");
      sessionStorage.setItem("selectedClass", selectedClass);
      continueBtn.classList.add("active");
    });
  });

  continueBtn.addEventListener("click", () => {
    if (!selectedClass) {
      alert("Please select a class!");
      return;
    }
    window.location.href = "page3.html";
  });
}

//  PAGE 2 — Interest Selection
function initPage2() {
  const interestBoxes = document.querySelectorAll(".interest-box");
  const continueBtn = document.getElementById("continueInterest");
  const MIN_SELECTION = 2;

  let selectedInterests =
    JSON.parse(sessionStorage.getItem("selectedInterests")) || [];

  // Restore previous selections
  if (selectedInterests.length > 0) {
    interestBoxes.forEach((box) => {
      const interest = box.querySelector("h2").textContent.trim();
      if (selectedInterests.includes(interest)) box.classList.add("selected");
    });
    updateCounter();
  }

  interestBoxes.forEach((box) => {
    box.addEventListener("click", () => {
      const interest = box.querySelector("h2").textContent.trim();

      if (box.classList.contains("selected")) {
        box.classList.remove("selected");
        selectedInterests = selectedInterests.filter((i) => i !== interest);
      } else {
        box.classList.add("selected");
        selectedInterests.push(interest);
      }

      sessionStorage.setItem(
        "selectedInterests",
        JSON.stringify(selectedInterests),
      );
      updateCounter();
    });
  });

  function updateCounter() {
    const count = selectedInterests.length;
    if (count >= MIN_SELECTION) {
      continueBtn.textContent = `Continue (${count} selected)`;
      continueBtn.classList.add("ready");
      continueBtn.classList.remove("error-state");
    } else if (count === 1) {
      continueBtn.textContent = `Pick ${MIN_SELECTION - count} more`;
      continueBtn.classList.remove("ready");
    } else {
      continueBtn.textContent = "Continue";
      continueBtn.classList.remove("ready");
    }
  }

  continueBtn.addEventListener("click", () => {
    if (selectedInterests.length < MIN_SELECTION) {
      alert(`Select at least ${MIN_SELECTION} interests!`);
      return;
    }
    window.location.href = "page4.html";
  });
}

//  PAGE 3 — Skills & Work Preference
function initPage3() {
  const sliders = document.querySelectorAll(".skill-level");
  const radios = document.querySelectorAll('input[name="work-preference"]');
  const continueBtn = document.getElementById("continueSkills");

  const skillNames = [
    "Logical Thinking",
    "Creative Expression",
    "Speaking & Writing",
    "Leading & Motivating",
    "Technical Work",
    "Understanding People",
  ];

  const savedSkills = JSON.parse(sessionStorage.getItem("skillLevels")) || null;
  const savedPreference = sessionStorage.getItem("workPreference") || null;

  // Restore sliders
  sliders.forEach((slider, index) => {
    const valueDisplay = slider
      .closest(".range-box")
      .querySelector(".range-flex p");

    if (savedSkills && savedSkills[index] !== undefined) {
      slider.value = savedSkills[index];
      valueDisplay.textContent = savedSkills[index];
    }

    updateSliderColor(slider, slider.value);

    slider.addEventListener("input", () => {
      valueDisplay.textContent = slider.value;
      updateSliderColor(slider, slider.value);
      saveSkills();
    });
  });

  // Restore radio
  if (savedPreference) {
    radios.forEach((radio) => {
      if (radio.value === savedPreference) radio.checked = true;
    });
  }

  radios.forEach((radio) => {
    radio.addEventListener("change", () => {
      sessionStorage.setItem("workPreference", radio.value);
    });
  });

  function saveSkills() {
    const values = Array.from(sliders).map((s) => parseInt(s.value));
    sessionStorage.setItem("skillLevels", JSON.stringify(values));
    const namedSkills = {};
    values.forEach((val, i) => (namedSkills[skillNames[i]] = val));
    sessionStorage.setItem("namedSkills", JSON.stringify(namedSkills));
  }

  function updateSliderColor(slider, value) {
    const percent = ((value - 1) / 4) * 100;
    slider.style.background = `linear-gradient(
      to right,
      #6c63ff 0%,
      #6c63ff ${percent}%,
      #ddd ${percent}%,
      #ddd 100%
    )`;
  }

  continueBtn.addEventListener("click", () => {
    const radioSelected = Array.from(radios).some((r) => r.checked);
    if (!radioSelected) {
      shakeBtn(continueBtn, "Please select how you prefer to work!");
      return;
    }
    saveSkills();
    window.location.href = "page5.html";
  });
}

//  PAGE 4 — Career Results
function initPage4() {
  const careerList = document.getElementById("careerList");
  const stage = sessionStorage.getItem("selectedClass");
  const interests =
    JSON.parse(sessionStorage.getItem("selectedInterests")) || [];
  const skills = JSON.parse(sessionStorage.getItem("namedSkills")) || {};
  const workPreference = sessionStorage.getItem("workPreference") || "";

  // Manual career Database
  const careerDatabase = [
    {
      title: "Software Engineer",
      emoji: "💻",
      tags: ["Technology"],
      skillWeights: { "Logical Thinking": 5, "Technical Work": 4 },
      workStyle: ["alone", "both"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Build apps, websites, and systems. High demand, great pay, and endless creative scope.",
      steps: {
        "class-10":
          "Focus on Maths & Science. Start learning basic coding (Python/Scratch).",
        "class-12": "Take PCM. Prepare for JEE or pursue B.Tech/BCA.",
        "after-graduation":
          "Build a portfolio, contribute to open-source, and apply for tech roles or startups.",
      },
    },
    {
      title: "Data Scientist",
      emoji: "📊",
      tags: ["Technology", "Math & Finance", "Science"],
      skillWeights: { "Logical Thinking": 5, "Technical Work": 3 },
      workStyle: ["alone", "both"],
      stages: ["class-12", "after-graduation"],
      description:
        "Analyse data to drive real-world decisions using statistics, Python, and machine learning.",
      steps: {
        "class-12": "Take PCM/PCB. Focus on Statistics and Maths.",
        "after-graduation":
          "Learn Python, SQL, and ML. Build Kaggle projects and apply for analyst/data roles.",
      },
    },
    {
      title: "Doctor / Physician",
      emoji: "🩺",
      tags: ["Healthcare", "Science"],
      skillWeights: { "Understanding People": 5, "Logical Thinking": 4 },
      workStyle: ["team", "both"],
      stages: ["class-10", "class-12"],
      description:
        "Diagnose, treat, and care for patients. One of the most respected and impactful careers.",
      steps: {
        "class-10":
          "Focus on Biology, Chemistry, and Physics. Build strong study habits.",
        "class-12": "Take PCB. Crack NEET for MBBS admission.",
      },
    },
    {
      title: "Entrepreneur / Startup Founder",
      emoji: "🚀",
      tags: ["Business", "Technology"],
      skillWeights: { "Leading & Motivating": 5, "Speaking & Writing": 3 },
      workStyle: ["both"],
      stages: ["class-12", "after-graduation"],
      description:
        "Build your own venture, solve real problems, and lead a team with your vision.",
      steps: {
        "class-12":
          "Join business clubs, read about startups, pursue BBA or B.Tech.",
        "after-graduation":
          "Validate your idea, build an MVP, and apply to incubators like Y Combinator or NASSCOM.",
      },
    },
    {
      title: "Lawyer / Legal Advisor",
      emoji: "⚖️",
      tags: ["Law"],
      skillWeights: { "Speaking & Writing": 5, "Logical Thinking": 4 },
      workStyle: ["both", "alone"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Argue cases, draft contracts, and champion justice. A powerful voice for change.",
      steps: {
        "class-10":
          "Build reading and debate skills. Study Social Sciences and English.",
        "class-12": "Take Humanities. Prepare for CLAT for NLU admission.",
        "after-graduation":
          "Enrol in LLB, intern at law firms, and specialise in corporate, criminal, or IP law.",
      },
    },
    {
      title: "UX/UI Designer",
      emoji: "🎨",
      tags: ["Arts&Design", "Technology"],
      skillWeights: { "Creative Expression": 5, "Technical Work": 3 },
      workStyle: ["both", "alone"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Design digital experiences people love — apps, websites, and products that just work.",
      steps: {
        "class-10":
          "Practice drawing and digital art. Explore free tools like Canva and Figma.",
        "class-12": "Take Fine Arts or PCM. Build a design portfolio.",
        "after-graduation":
          "Master Figma, learn design principles, and freelance or join product companies.",
      },
    },
    {
      title: "Journalist / Content Creator",
      emoji: "✍️",
      tags: ["Writing", "Arts&Design"],
      skillWeights: { "Speaking & Writing": 5, "Creative Expression": 4 },
      workStyle: ["both", "alone"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Tell stories that matter — through news, blogs, video, or social media.",
      steps: {
        "class-10":
          "Start a journal or school blog. Practise writing and storytelling.",
        "class-12":
          "Take Humanities/English. Contribute to school magazines or YouTube.",
        "after-graduation":
          "Pursue BA Journalism or Mass Comm. Build an online portfolio and pitch to publications.",
      },
    },
    {
      title: "Financial Analyst / CA",
      emoji: "💰",
      tags: ["Math & Finance", "Business"],
      skillWeights: { "Logical Thinking": 4, "Technical Work": 3 },
      workStyle: ["alone", "both"],
      stages: ["class-12", "after-graduation"],
      description:
        "Manage money, analyse investments, and keep businesses financially healthy.",
      steps: {
        "class-12": "Take Commerce with Maths. Start CA Foundation after 12th.",
        "after-graduation":
          "Complete CA/CFA, intern at accounting firms, and target banks or financial institutions.",
      },
    },
    {
      title: "Teacher / Educator",
      emoji: "📚",
      tags: ["Teaching"],
      skillWeights: { "Understanding People": 5, "Speaking & Writing": 4 },
      workStyle: ["team", "both"],
      stages: ["class-12", "after-graduation"],
      description:
        "Inspire the next generation. Teaching is one of the most lasting ways to impact the world.",
      steps: {
        "class-12":
          "Take your subject stream deeply. Explore tutoring juniors.",
        "after-graduation":
          "Pursue B.Ed, crack CTET/STET, or build an online course on your subject.",
      },
    },
    {
      title: "Environmental Scientist",
      emoji: "🌿",
      tags: ["Environment", "Science"],
      skillWeights: { "Logical Thinking": 4, "Technical Work": 3 },
      workStyle: ["both", "alone"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Protect ecosystems, research climate change, and build a sustainable planet.",
      steps: {
        "class-10": "Join environment clubs. Study Biology and Geography.",
        "class-12":
          "Take PCB/PCM. Volunteer with NGOs or conservation projects.",
        "after-graduation":
          "Pursue B.Sc Environmental Science, research internships, or work with policy bodies.",
      },
    },
    {
      title: "Sports Coach / Athlete",
      emoji: "🏅",
      tags: ["Sports & Recreation"],
      skillWeights: { "Leading & Motivating": 4, "Understanding People": 3 },
      workStyle: ["team", "both"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Train athletes, build champions, and turn passion for sport into a profession.",
      steps: {
        "class-10":
          "Join school sports teams. Train consistently and compete at district level.",
        "class-12": "Pursue sports quota admissions or apply to NIS Patiala.",
        "after-graduation":
          "Get certified coaching licenses (SAI/NIS), work with academies or sports brands.",
      },
    },
    {
      title: "Musician / Performing Artist",
      emoji: "🎵",
      tags: ["Music & Arts", "Arts&Design"],
      skillWeights: { "Creative Expression": 5, "Speaking & Writing": 3 },
      workStyle: ["both", "alone"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Perform, compose, and create art that moves people — on stage, in studios, or online.",
      steps: {
        "class-10":
          "Take formal music/dance training. Perform at school events.",
        "class-12":
          "Pursue Fine Arts or Music at 12th. Apply to NSD or music colleges.",
        "after-graduation":
          "Release original work, build a fanbase online, and audition for productions.",
      },
    },
    {
      title: "Nurse / Allied Health Professional",
      emoji: "🏥",
      tags: ["Healthcare"],
      skillWeights: { "Understanding People": 5, "Technical Work": 3 },
      workStyle: ["team", "both"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Deliver hands-on patient care and be the backbone of every hospital team.",
      steps: {
        "class-10": "Focus on Biology and build empathy through volunteering.",
        "class-12": "Take PCB. Apply for B.Sc Nursing or Paramedical programs.",
        "after-graduation":
          "Clear nursing board exams, specialise in ICU/OT, and explore abroad opportunities.",
      },
    },
    {
      title: "Product Manager",
      emoji: "📱",
      tags: ["Technology", "Business"],
      skillWeights: { "Leading & Motivating": 4, "Speaking & Writing": 4 },
      workStyle: ["team", "both"],
      stages: ["after-graduation"],
      description:
        "Own the vision of a product — bridge tech, design, and business to ship great things.",
      steps: {
        "after-graduation":
          "Get a tech or MBA degree, intern at startups, learn Agile, and apply to top product companies.",
      },
    },
    {
      title: "Graphic Designer",
      emoji: "🖌️",
      tags: ["Arts&Design", "Writing"],
      skillWeights: { "Creative Expression": 5, "Technical Work": 3 },
      workStyle: ["alone", "both"],
      stages: ["class-10", "class-12", "after-graduation"],
      description:
        "Create visuals that communicate, persuade, and inspire — for brands, media, and more.",
      steps: {
        "class-10":
          "Practise digital art and design with free tools like Canva.",
        "class-12": "Take Fine Arts. Build a portfolio of real projects.",
        "after-graduation":
          "Master Adobe Suite, freelance on platforms like Fiverr, or join an agency.",
      },
    },
  ];

  // Scoring box
  function scoreCareer(career) {
    let score = 0;
    if (!career.stages.includes(stage)) return -1;

    interests.forEach((interest) => {
      if (career.tags.includes(interest)) score += 40;
    });

    Object.entries(career.skillWeights).forEach(([skill, weight]) => {
      const userLevel = skills[skill] || 1;
      score += userLevel * weight * 0.6;
    });

    const prefMap = {
      "I work best alone": "alone",
      "I thrive in teams": "team",
      Both: "both",
    };
    const userPref = Object.entries(prefMap).find(([key]) =>
      workPreference.includes(key),
    );
    if (userPref && career.workStyle.includes(userPref[1])) score += 20;

    return score;
  }

  function getTopCareers(topN = 5) {
    return careerDatabase
      .map((career) => ({ ...career, score: scoreCareer(career) }))
      .filter((c) => c.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topN);
  }

  //  Render the result makes full li file under ul
  function renderResults() {
    const topCareers = getTopCareers(5);

    if (topCareers.length === 0) {
      careerList.innerHTML = `
        <li class="no-result">
          <p>We couldn't find strong matches.
          <a href="page2.html">Try updating your answers</a> for better results.</p>
        </li>`;
      return;
    }

    careerList.innerHTML = topCareers
      .map((career, index) => {
        const step =
          career.steps[stage] ||
          "Explore this field through online courses and mentors.";
        const matchPercent = Math.min(
          Math.round((career.score / 200) * 100),
          99,
        );
        const isTop = index === 0;

        return `
        <li class="career-card ${isTop ? "top-pick" : ""}" style="animation-delay: ${index * 0.12}s">
          ${isTop ? '<div class="best-match-badge"> Best Match</div>' : ""}
          <div class="career-header">
            <span class="career-emoji">${career.emoji}</span>
            <div>
              <h2 class="career-title">${career.title}</h2>
              <div class="match-bar-wrap">
                <div class="match-bar" style="--target-width: ${matchPercent}%"></div>
                <span class="match-label">${matchPercent}% match</span>
              </div>
            </div>
          </div>
          <div class="career-box">
             <p class="career-desc">${career.description}</p>
             <div class="career-step">
               <span class="step-label"> ➝ Your next step :-</span>
               <p>${step}</p>
             </div>
             <div class="career-tags">
              ${career.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
             </div>
          </div>
        </li>`;
      })
      .join("");

    requestAnimationFrame(() => {
      document
        .querySelectorAll(".match-bar")
        .forEach((bar) => bar.classList.add("animate"));
    });
  }

  // Guard — redirect if assessment was skipped
  if (!stage || interests.length === 0) {
    document.querySelector(".result-container").innerHTML = `
      <div class="no-data">
        <h2>Oops! No data found.</h2>
        <p>It looks like you skipped some steps.</p>
        <a href="page2.html" class="main-btn">Start the Assessment</a>
      </div>`;
  } else {
    renderResults();
  }
}

// Run's the right function based on current page
document.addEventListener("DOMContentLoaded", () => {
  if (Page.isPage1()) initPage1();
  else if (Page.isPage2()) initPage2();
  else if (Page.isPage3()) initPage3();
  else if (Page.isPage4()) initPage4();
});

// For restarting the assesment
const restartBtn = document.getElementById("restartBtn");

restartBtn.addEventListener("click", () => {
  // remove saved data
  sessionStorage.clear();
  // go back to home page
  window.location.href = "index.html";
});
