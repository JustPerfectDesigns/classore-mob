# Classore AI Feature — Complete UI/UX Workflow

## Table of Contents
1. [Entry Point: Homepage](#entry-point-homepage)
2. [AI Welcome & Onboarding](#ai-welcome--onboarding)
3. [Conversational Chat Flow](#conversational-chat-flow)
4. [Topic Selection Modal](#topic-selection-modal)
5. [Exam/Subject Drawer](#examsubject-drawer)
6. [General Navigation & State](#general-navigation--state)
7. [UI/UX & Design System](#uiux--design-system)
8. [Workflow Summary](#workflow-summary)

---

## 1. Entry Point: Homepage
- **Floating AI Button**
  - Fixed at the bottom right of the home screen.
  - Circular, with a gradient border (#F17B2C → #6F42C100), white background, and the AI icon (gradient fill: #6F42C1 → #F67F36).
  - Tapping the button opens the AI Welcome Modal.

---

## 2. AI Welcome & Onboarding
- **Welcome Modal**
  - Uses the project Modal component (blurred background, slides up from bottom).
  - Contains:
    - AI icon with gradient background.
    - Welcome message (e.g., "Welcome to Classore AI").
    - List of AI features/benefits (with icons):
      - Master any topic with smart explanations
      - See diagrams, steps, and examples visually
      - Chat with Classore AI like a real teacher
    - "Get Started" button (primary, purple background).
- **AI Tutor Greeting**
  - After "Get Started", user sees a centered greeting (e.g., "Hi John.. Are you ready to train your AI?") with a "Let's go" button.

---

## 3. Conversational Chat Flow
- **Main Chat Modal**
  - Uses the Modal component, overlays the home/dashboard.
  - Header:
    - Title: "My AI Tutor"
    - AI icon (left)
    - Menu icon (top right) — opens the Exam/Subject Drawer
  - **Chat Bubbles:**
    - **AI Messages:**
      - Left-aligned, with AI icon and gradient background.
      - Can include bold headings, bullet points, and multi-line text.
    - **User Messages:**
      - Right-aligned, with user initials in a dark circle.
      - Shows selected options or typed questions.
  - **Step-by-Step Flow:**
    - Each AI message prompts the user for a selection or input.
    - User responds by tapping an option or entering text/voice.
    - The chat history is preserved as the user progresses.
  - **Example Steps:**
    1. Learning Level (Beginner, Intermediate, Advanced, I'm not sure)
    2. Course Selection (JAMB, WAEC, IELTS, TOEFL)
    3. Subject Selection (Mathematics, English, Chemistry, Physics)
    4. Confidence Level (I'm struggling, I'm okay but need help sometimes, etc.)
    5. Topic Selection (Algebra, Arithmetic, etc. — opens Topic Selection Modal)
    6. Confirmation ("I'm ready 🚀")
    7. AI Explanation (e.g., "What is Algebra?")
    8. Follow-up ("Shall we continue?" with options: Yes, Continue; Please, teach again; Break it down more; Ask a question)
    9. User-Initiated Question (text or voice input)
- **Bottom Controls:**
  - Hand-raise icon (toggleable)
  - Speaker icon (for text-to-speech)
  - Input area (for typing or voice input, when needed)
  - "Select a Topic" button (when relevant)

---

## 4. Topic Selection Modal
- **Modal Overlay**
  - Uses the Modal component, slides up from the bottom, blurred background.
  - Title: "Select a Topic"
  - Search bar at the top.
  - List of pill-shaped topic buttons (e.g., Algebra, Arithmetic, Calculus, etc.).
  - Selected topic is highlighted (purple border/background).
  - Scrollable for long lists.
  - Close button (top right).

---

## 5. Exam/Subject Drawer
- **Drawer Overlay**
  - Opens from the right (or slides over), blurred background.
  - Title: "My Exams"
  - List of exams (e.g., JAMB, TOEFL, GRE), each expandable to show subjects.
  - Subjects listed under each exam; selected subject is highlighted.
  - "Exit AI Playground" button at the bottom with a refresh/restart icon.
  - Close button (top right).
  - Can be opened at any time by clicking the menu icon in the chat header.

---

## 6. General Navigation & State
- User can:
  - Open the exam/subject drawer at any time from the chat screen (menu icon, top right).
  - Open the topic selection modal when prompted by the AI or by tapping a button.
  - Exit or restart the AI playground from the drawer.
  - Return to the chat flow after making a selection in any modal/drawer.
- All state (chat history, selections, modal/drawer open/close) is managed locally (no backend/API).
- The UI is always responsive, visually consistent, and uses the specified gradients/colors.

---

## 7. UI/UX & Design System
- **Colors & Gradients:**
  - AI icon and chat bubbles use:
    - Linear Gradient: #6F42C1 (purple) → #F67F36 (orange)
    - Gradient Border: #F17B2C → transparent (#6F42C100)
    - White (#FFFFFF) for backgrounds and icon fill (not in gradients)
- **Modal Usage:**
  - All overlays (welcome, chat, topic selector, drawer) use the project's Modal component with blurred backgrounds and smooth transitions.
- **Component Naming & Structure:**
  - PascalCase for components (e.g., FloatingButtonAi.jsx, ModalAiWelcome.jsx, AiChatModal.jsx, AiTopicSelectorModal.jsx, AiExamDrawer.jsx, etc.)
  - All code follows project conventions (Tailwind/NativeWind for styling, no TypeScript, etc.)

---

## 8. Workflow Summary
1. User taps the floating AI button on the home screen.
2. AI Welcome Modal appears; user taps "Get Started".
3. AI Tutor greeting screen; user taps "Let's go".
4. Conversational chat flow begins:
    - AI asks questions, user selects options or enters input.
    - Topic selection opens a modal.
    - User can open the exam/subject drawer at any time from the chat header.
    - User can exit/restart the AI playground from the drawer.
    - All overlays use the Modal component.
    - All state is managed locally.
5. The chat continues as a guided, interactive flow, with the AI providing explanations, asking questions, and allowing the user to ask questions or request further breakdowns.

---

**This document should be used as the single source of truth for implementing the Classore AI feature UI/UX.** 