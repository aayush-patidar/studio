# **App Name**: Akshar AI

## Core Features:

- Authentication: Implements Firebase Authentication with Google and Email/Password login.
- Role Selection: After the first login, prompts the user to choose a role (Teacher or Child) and saves the user's role and name in Firestore.
- Child Interface: Displays a letter card and 'Hear Sound', 'Speak', 'I Got It', and 'I’m Stuck' buttons for the child user. It also includes a 'Finish Session' button to save session data to Firestore.
- Teacher Dashboard: Displays a list of students with columns for Name, Age, Language, Risk, and Confidence, fetched from Firestore. Includes a 'View Report' button for each student.
- Student Profile & Risk Report: Shows student profiles with a Dyslexia Risk Report, including riskScore, confidence %, indicators list, and recommendation text. The risk report auto-generates based on data such as number of errors, latency and phoneme score.
- AI Teaching Plan Generation: Generates daily checklists of work to assign to students, assisting with their progress
- Mock Data Tracking: Tracks attempts, errors, and average response time during sessions and stores them in Firestore.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5), providing a sense of trust and intelligence suitable for educational content.
- Background color: Light blue (#E3F2FD), creating a calm and approachable learning environment.
- Accent color: Teal (#009688), used to highlight interactive elements and important actions, such as buttons.
- Body and headline font: 'PT Sans', a humanist sans-serif with a modern look and a little warmth and personality.
- Use clear and intuitive icons, with a focus on representing learning concepts. Illustrations and emoticons can add a welcoming touch for students.
- Clean and intuitive layout to facilitate easy navigation for both teachers and children. Use a grid-based system for responsive design.
- Subtle transitions and feedback animations to enhance user experience. Use animation sparingly to avoid distracting users from the educational content.