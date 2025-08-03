document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
        // Close menu when a link is clicked
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }

    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
            // Close mobile menu if open
            if (!mobileMenu.classList.contains('hidden')) {
                mobileMenu.classList.add('hidden');
            }
        });
    });

    // Patient Journey Steps Visibility & Interactivity
    const journeySteps = [
        { id: 'step1', statusId: 'id-status' },
        { id: 'step2', statusId: 'consent-status' },
        { id: 'step3', statusId: 'clinical-dialogue-status' },
        { id: 'step4', statusId: 'data-entry-status' },
        { id: 'step5', statusId: 'categorization-status' },
        { id: 'step6', statusId: 'exit-status' }
    ];

    let currentStepIndex = -1; // -1 means welcome section

    const showNextStep = () => {
        if (currentStepIndex >= 0) {
            const currentStepElement = document.getElementById(journeySteps[currentStepIndex].id);
            if (currentStepElement) {
                currentStepElement.classList.remove('visible-step');
                currentStepElement.classList.add('hidden-step');
                currentStepElement.style.opacity = '0'; // Ensure it's hidden before removing display
                currentStepElement.style.transform = 'translateY(20px)';
                currentStepElement.style.display = 'none'; // Completely hide after animation
            }
        }

        currentStepIndex++;
        if (currentStepIndex < journeySteps.length) {
            const nextStepElement = document.getElementById(journeySteps[currentStepIndex].id);
            if (nextStepElement) {
                nextStepElement.style.display = 'flex'; // Make it flex for layout
                setTimeout(() => { // Small delay to ensure display change applies before animation
                    nextStepElement.classList.remove('hidden-step');
                    nextStepElement.classList.add('visible-step');
                    nextStepElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 50);

                // Specific interactions for each step
                switch (journeySteps[currentStepIndex].id) {
                    case 'step1':
                        document.getElementById('id-scan-btn').onclick = simulateIDScan;
                        break;
                    case 'step2':
                        document.getElementById('consent-allow-btn').onclick = () => simulateConsent('allowed');
                        document.getElementById('consent-deny-btn').onclick = () => simulateConsent('denied');
                        break;
                    case 'step3':
                        // Nothing to click here, it's a display of dialogue
                        break;
                    case 'step4':
                        document.getElementById('scan-lab-btn').onclick = simulateLabScan;
                        document.getElementById('add-notes-btn').onclick = simulateVoiceNotes;
                        break;
                    case 'step5':
                        simulateCategorization();
                        break;
                    case 'step6':
                        document.getElementById('close-session-btn').onclick = simulateCloseSession;
                        break;
                }
            }
        }
    };

    // Initial button to start the journey
    const startJourneyBtn = document.getElementById('start-journey-btn');
    if (startJourneyBtn) {
        startJourneyBtn.addEventListener('click', () => {
            document.getElementById('welcome').style.display = 'none'; // Hide welcome section
            showNextStep(); // Show first step
        });
    }

    // Helper function to update status
    const updateStatus = (stepId, message, isError = false) => {
        const statusElement = document.getElementById(stepId);
        if (statusElement) {
            statusElement.textContent = message;
            statusElement.className = `mt-4 text-center md:text-left font-medium text-sm ${isError ? 'text-red-600' : 'text-green-600'} animate-fadeIn`;
        }
    };

    // Step 1: Simulate ID Scan
    const simulateIDScan = () => {
        const inputField = document.getElementById('sanjeevani-id');
        const sanjeevaniId = inputField.value.trim();
        const statusId = journeySteps[0].statusId;

        if (sanjeevaniId.length > 0) {
            inputField.disabled = true;
            document.getElementById('id-scan-btn').disabled = true;
            document.getElementById('id-scan-btn').innerHTML = '<span class="loading-spinner mr-2"></span> Scanning...';
            updateStatus(statusId, 'Scanning ID, please wait...', false);

            setTimeout(() => {
                updateStatus(statusId, `Sanjeevani ID "${sanjeevaniId}" recognized. Proceeding...`);
                setTimeout(showNextStep, 1500); // Move to next step after success
            }, 2000);
        } else {
            updateStatus(statusId, 'Please enter or scan a Sanjeevani ID.', true);
        }
    };

    // Step 2: Simulate Consent
    const simulateConsent = (action) => {
        const statusId = journeySteps[1].statusId;
        document.getElementById('consent-allow-btn').disabled = true;
        document.getElementById('consent-deny-btn').disabled = true;

        if (action === 'allowed') {
            updateStatus(statusId, 'Consent granted. Unlocking medical history...', false);
        } else {
            updateStatus(statusId, 'Access denied. Only general history available.', true);
        }

        setTimeout(() => {
            showNextStep(); // Move to next step regardless of consent outcome
        }, 1500);
    };

    // Step 4: Simulate Lab Scan
    const simulateLabScan = () => {
        const statusId = journeySteps[3].statusId;
        document.getElementById('scan-lab-btn').disabled = true;
        document.getElementById('add-notes-btn').disabled = true;
        document.getElementById('scan-lab-btn').innerHTML = '<span class="loading-spinner mr-2"></span> Scanning...';
        updateStatus(statusId, 'Scanning lab report and vitals...', false);

        setTimeout(() => {
            updateStatus(statusId, 'Lab results and vitals auto-captured!', false);
            document.getElementById('scan-lab-btn').innerHTML = '<svg class="w-6 h-6 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg> Scan Lab Report'; // Restore original text
            document.getElementById('scan-lab-btn').classList.add('animate-pulseBg');
            setTimeout(() => {
                document.getElementById('scan-lab-btn').classList.remove('animate-pulseBg');
                showNextStep(); // Move to next step
            }, 1000); // Short delay for pulse effect
        }, 2500);
    };

    // Step 4: Simulate Voice Notes
    const simulateVoiceNotes = () => {
        const statusId = journeySteps[3].statusId;
        document.getElementById('scan-lab-btn').disabled = true;
        document.getElementById('add-notes-btn').disabled = true;
        document.getElementById('add-notes-btn').innerHTML = '<span class="loading-spinner mr-2"></span> Recording...';
        updateStatus(statusId, 'Recording voice notes for additional details...', false);

        setTimeout(() => {
            updateStatus(statusId, 'Voice notes converted to text and added!', false);
            document.getElementById('add-notes-btn').innerHTML = '<svg class="w-6 h-6 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg> Add Voice Notes'; // Restore original text
            document.getElementById('add-notes-btn').classList.add('animate-pulseBg');
            setTimeout(() => {
                document.getElementById('add-notes-btn').classList.remove('animate-pulseBg');
                showNextStep(); // Move to next step
            }, 1000); // Short delay for pulse effect
        }, 2500);
    };


    // Step 5: Simulate Categorization
    const simulateCategorization = () => {
        const spinner = document.getElementById('categorization-spinner');
        const text = document.getElementById('categorization-text');
        const sensitiveInfo = document.getElementById('sensitive-mask-info');

        spinner.style.display = 'block'; // Show spinner
        text.textContent = 'Processing medical history...';
        sensitiveInfo.classList.add('hidden'); // Hide sensitive info initially

        setTimeout(() => {
            spinner.style.display = 'none'; // Hide spinner
            text.innerHTML = '<svg class="w-6 h-6 inline-block mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg> History updated and categorized.';
            sensitiveInfo.classList.remove('hidden'); // Show sensitive info
            sensitiveInfo.classList.add('animate-fadeIn'); // Animate it in

            setTimeout(showNextStep, 2000);
        }, 3000);
    };

    // Step 6: Simulate Close Session
    const simulateCloseSession = () => {
        const statusId = journeySteps[5].statusId;
        const summaryDisplay = document.getElementById('summary-display');
        document.getElementById('close-session-btn').disabled = true;
        document.getElementById('close-session-btn').innerHTML = '<span class="loading-spinner mr-2"></span> Syncing...';
        updateStatus(statusId, 'Closing session and syncing data...', false);

        setTimeout(() => {
            updateStatus(statusId, 'Session successfully closed and data synced to your Sanjeevani account!', false);
            summaryDisplay.classList.remove('hidden');
            summaryDisplay.classList.add('animate-fadeIn');
            document.getElementById('close-session-btn').innerHTML = '<svg class="w-6 h-6 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg> Session Closed'; // Restore original text
            // No next step, end of journey simulation
        }, 3000);
    };

    // Inject custom CSS for the loading spinner, since it's a utility
    const style = document.createElement('style');
    style.innerHTML = `
        .loading-spinner {
            display: inline-block;
            width: 1.5em;
            height: 1.5em;
            vertical-align: text-bottom;
            border: 0.2em solid currentColor;
            border-right-color: transparent;
            border-radius: 50%;
            -webkit-animation: spinner-border .75s linear infinite;
            animation: spinner-border .75s linear infinite;
        }

        @-webkit-keyframes spinner-border {
            to { -webkit-transform: rotate(360deg); transform: rotate(360deg); }
        }

        @keyframes spinner-border {
            to { -webkit-transform: rotate(360deg); transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
});