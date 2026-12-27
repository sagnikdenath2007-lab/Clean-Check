
/* =========================================
   CLEAN-CHECK - TEAM CELEXIA
   JavaScript Functionality
   ========================================= */


/* 1. PERSON IN CHARGE CONTACT DETAILS

   Replace these demo details with the
   authorised supervisor's details.

   Indian phone format: 91XXXXXXXXXX
   No spaces or plus sign.
*/

const supervisor = {
    name: "Public Toilet Supervisor",
    phone: "919876543210",
    email: "supervisor@example.com"
};


/* 2. LOAD SAVED RECORDS */

let inspections = JSON.parse(
    localStorage.getItem("cleanCheckInspections") || "[]"
);

let faults = JSON.parse(
    localStorage.getItem("cleanCheckFaults") || "[]"
);

let latestComplaintId = null;


/* 3. SAVE RECORDS */

function saveData() {

    localStorage.setItem(
        "cleanCheckInspections",
        JSON.stringify(inspections)
    );

    localStorage.setItem(
        "cleanCheckFaults",
        JSON.stringify(faults)
    );

}


/* 4. PAGE NAVIGATION */

function showPage(pageId) {

    const pages = document.querySelectorAll(".page");

    pages.forEach(function(page) {
        page.classList.add("hidden");
    });

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) {
        console.error("Page not found:", pageId);
        return;
    }

    selectedPage.classList.remove("hidden");

    if (pageId === "dashboard") {
        updateDashboard();
    }

    if (pageId === "supervisor") {
        displaySupervisor();
    }

    if (pageId === "history") {
        displayHistory();
    }

    window.scrollTo(0, 0);
}


/* 5. DASHBOARD STATISTICS */

function updateDashboard() {

    document.getElementById("inspectionCount").textContent =
        inspections.length;

    document.getElementById("pendingCount").textContent =
        faults.filter(function(fault) {
            return fault.status !== "Resolved";
        }).length;

    document.getElementById("resolvedCount").textContent =
        faults.filter(function(fault) {
            return fault.status === "Resolved";
        }).length;

}


/* 6. GOOGLE MAPS GPS LOCATION */

function getToiletLocation() {

    const message =
        document.getElementById("locationMessage");

    const button =
        document.getElementById("locateButton");

    if (!navigator.geolocation) {

        message.textContent =
            "GPS is not supported by this browser.";

        return;
    }

    button.disabled = true;

    message.textContent =
        "Getting your current location. Please wait...";

    navigator.geolocation.getCurrentPosition(

        function(position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            document.getElementById("latitude").value =
                latitude;

            document.getElementById("longitude").value =
                longitude;

            const mapURL =
                "https://www.google.com/maps/search/?api=1&query=" +
                latitude + "," + longitude;

            const mapLink =
                document.getElementById("googleMapsLink");

            mapLink.href = mapURL;

            mapLink.classList.remove("hidden");

            message.textContent =
                "Location captured! Approximate accuracy: " +
                Math.round(position.coords.accuracy) +
                " metres.";

            button.disabled = false;

        },

        function(error) {

            if (error.code === error.PERMISSION_DENIED) {

                message.textContent =
                    "Location permission denied. Please allow location access.";

            } else if (error.code === error.POSITION_UNAVAILABLE) {

                message.textContent =
                    "Location information is unavailable.";

            } else {

                message.textContent =
                    "Location request timed out. Please try again.";

            }

            button.disabled = false;

        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }

    );

}


/* 7. INSPECTION FORM */

document.getElementById("inspectionForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const inspection = {

            id: Date.now(),

            cleanliness:
                document.getElementById("cleanliness").value,

            water:
                document.getElementById("water").value,

            flush:
                document.getElementById("flush").value,

            lighting:
                document.getElementById("lighting").value,

            soap:
                document.getElementById("soap").value,

            babyStation:
                document.getElementById("babyStation").value,

            accessibleToilet:
                document.getElementById("accessibleToilet").value,

            ramp:
                document.getElementById("ramp").value,

            grabBars:
                document.getElementById("grabBars").value,

            date: new Date().toLocaleString()

        };

        inspections.push(inspection);

        saveData();

        document.getElementById("inspectionMessage").textContent =
            "Inspection submitted successfully!";

        this.reset();

        updateDashboard();

    });


/* 8. HELPER: GET SELECTED CHECKBOXES */

function getSelectedOptions(groupName) {

    return Array.from(
        document.querySelectorAll(
            'input[name="' + groupName + '"]:checked'
        )
    ).map(function(item) {
        return item.value;
    });

}


/* 9. COMPLAINT REGISTRATION */

document.getElementById("faultForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const consent =
            document.getElementById("privacyConsent").checked;

        let userInformation = null;

        let babyNeeds = [];
        let accessNeeds = [];

        /*
          Store optional personal and accessibility
          information only when the user consents.
        */

        if (consent) {

            userInformation = {

                ageRange:
                    document.getElementById("ageRange").value ||
                    "Not provided",

                gender:
                    document.getElementById("gender").value ||
                    "Not provided",

                pregnancy:
                    document.getElementById("pregnancy").value ||
                    "Not provided",

                toiletType:
                    document.getElementById("toiletType").value ||
                    "No preference"

            };

            babyNeeds = getSelectedOptions("babyNeeds");

            accessNeeds = getSelectedOptions("accessNeeds");

        }


        const fault = {

            id: Date.now(),

            category:
                document.getElementById("faultCategory").value,

            location:
                document.getElementById("faultLocation").value,

            description:
                document.getElementById("faultDescription").value,

            latitude:
                document.getElementById("latitude").value,

            longitude:
                document.getElementById("longitude").value,

            userInformation: userInformation,

            babyNeeds: babyNeeds,

            accessNeeds: accessNeeds,

            consentGiven: consent,

            status: "Pending",

            repairNote: "",

            date: new Date().toLocaleString()

        };


        faults.push(fault);

        latestComplaintId = fault.id;

        saveData();


        document.getElementById("faultMessage").textContent =
            "Complaint registered successfully!";


        document.getElementById("submittedComplaint")
            .classList.remove("hidden");


        this.reset();

        document.getElementById("latitude").value = "";
        document.getElementById("longitude").value = "";

        document.getElementById("googleMapsLink")
            .classList.add("hidden");

        document.getElementById("locationMessage").textContent =
            "Location has not been captured.";

        updateDashboard();

    });


/* 10. SUPERVISOR CONTACT DETAILS */

function displayContactDetails() {

    document.getElementById("supervisorName").textContent =
        supervisor.name;

    const phoneConfigured =
        supervisor.phone !== "919876543210";

    const emailConfigured =
        supervisor.email !== "supervisor@example.com";

    document.getElementById("supervisorPhone").textContent =
        phoneConfigured
            ? supervisor.phone
            : "Demo number - replace before presentation";

    document.getElementById("supervisorEmail").textContent =
        emailConfigured
            ? supervisor.email
            : "Demo email - replace before presentation";


    const callLink =
        document.getElementById("callSupervisor");

    const whatsappLink =
        document.getElementById("whatsappSupervisor");

    const emailLink =
        document.getElementById("emailSupervisor");


    callLink.classList.add("hidden");
    whatsappLink.classList.add("hidden");
    emailLink.classList.add("hidden");


    if (phoneConfigured) {

        callLink.href = "tel:+" + supervisor.phone;

        whatsappLink.href =
            "https://wa.me/" + supervisor.phone;

        callLink.classList.remove("hidden");
        whatsappLink.classList.remove("hidden");

    }


    if (emailConfigured) {

        emailLink.href =
            "mailto:" + supervisor.email;

        emailLink.classList.remove("hidden");

    }

}


/* 11. CREATE WHATSAPP COMPLAINT MESSAGE */

function sendComplaintOnWhatsApp(fault) {

    if (supervisor.phone === "919876543210") {

        alert(
            "Please configure the authorised supervisor number in script.js first."
        );

        return;

    }


    let message =

        "CLEAN-CHECK MAINTENANCE COMPLAINT\n\n" +

        "Complaint ID: " + fault.id + "\n" +

        "Category: " + fault.category + "\n" +

        "Toilet Location: " + fault.location + "\n" +

        "Description: " + fault.description + "\n" +

        "Status: " + fault.status + "\n" +

        "Reported: " + fault.date;


    if (fault.latitude && fault.longitude) {

        message +=

            "\nGoogle Maps Location: " +

            "https://www.google.com/maps/search/?api=1&query=" +

            fault.latitude + "," + fault.longitude;

    }


    if (fault.consentGiven && fault.userInformation) {

        message +=

            "\n\nOPTIONAL USER INFORMATION" +

            "\nAge Range: " +
            fault.userInformation.ageRange +

            "\nGender: " +
            fault.userInformation.gender +

            "\nPregnancy Status: " +
            fault.userInformation.pregnancy +

            "\nPreferred Toilet Type: " +
            fault.userInformation.toiletType;


        if (fault.babyNeeds.length > 0) {

            message +=

                "\n\nBABY CARE REQUIREMENTS\n" +

                fault.babyNeeds.join("\n");

        }


        if (fault.accessNeeds.length > 0) {

            message +=

                "\n\nACCESSIBILITY REQUIREMENTS\n" +

                fault.accessNeeds.join("\n");

        }

    }


    const whatsappURL =

        "https://wa.me/" +

        supervisor.phone +

        "?text=" +

        encodeURIComponent(message);


    window.open(whatsappURL, "_blank");

}


/* 12. SEND LATEST COMPLAINT */

document.getElementById("sendLatestComplaint")
    .addEventListener("click", function() {

        const latestFault = faults.find(function(fault) {

            return fault.id === latestComplaintId;

        });

        if (latestFault) {

            sendComplaintOnWhatsApp(latestFault);

        } else {

            alert("Complaint record not found.");

        }

    });


/* 13. SUPERVISOR COMPLAINT DASHBOARD */

function displaySupervisor() {

    displayContactDetails();

    const container =
        document.getElementById("supervisorList");

    container.innerHTML = "";


    if (faults.length === 0) {

        container.textContent =
            "No complaints have been submitted yet.";

        return;

    }


    faults.forEach(function(fault) {

        const card = document.createElement("div");

        card.className = "record-card";


        function addText(title, value) {

            const paragraph = document.createElement("p");

            paragraph.textContent = title + ": " + value;

            card.appendChild(paragraph);

        }


        const heading = document.createElement("h3");

        heading.textContent =
            "Complaint: " + fault.category;

        card.appendChild(heading);


        addText("Complaint ID", fault.id);
        addText("Location", fault.location);
        addText("Description", fault.description);
        addText("Status", fault.status);
        addText("Reported", fault.date);


        if (fault.consentGiven && fault.userInformation) {

            const userHeading =
                document.createElement("h3");

            userHeading.textContent =
                "User Information (Consent Given)";

            card.appendChild(userHeading);


            addText(
                "Age Range",
                fault.userInformation.ageRange
            );

            addText(
                "Gender",
                fault.userInformation.gender
            );

            addText(
                "Pregnancy Status",
                fault.userInformation.pregnancy
            );

            addText(
                "Preferred Toilet",
                fault.userInformation.toiletType
            );


            if (fault.babyNeeds.length > 0) {

                addText(
                    "Baby Care Requirements",
                    fault.babyNeeds.join(", ")
                );

            }


            if (fault.accessNeeds.length > 0) {

                addText(
                    "Accessibility Requirements",
                    fault.accessNeeds.join(", ")
                );

            }

        } else {

            addText(
                "Optional User Information",
                "Not shared"
            );

        }


        if (fault.latitude && fault.longitude) {

            const mapLink =
                document.createElement("a");

            mapLink.href =
                "https://www.google.com/maps/search/?api=1&query=" +
                fault.latitude + "," + fault.longitude;

            mapLink.textContent =
                "View Toilet on Google Maps";

            mapLink.target = "_blank";

            mapLink.rel = "noopener noreferrer";

            card.appendChild(mapLink);

        }


        const whatsappButton =
            document.createElement("button");

        whatsappButton.textContent =
            "Send Complaint to Person in Charge";

        whatsappButton.addEventListener("click", function() {

            sendComplaintOnWhatsApp(fault);

        });

        card.appendChild(whatsappButton);


        if (fault.status === "Pending") {

            const startButton =
                document.createElement("button");

            startButton.textContent =
                "Mark In Progress";

            startButton.addEventListener("click", function() {

                fault.status = "In Progress";

                saveData();

                displaySupervisor();

                updateDashboard();

            });

            card.appendChild(startButton);

        }


        container.appendChild(card);

    });

}


/* 14. MAINTENANCE HISTORY */

function displayHistory() {

    const container =
        document.getElementById("historyList");

    container.innerHTML = "";


    if (faults.length === 0) {

        container.textContent =
            "No maintenance records are available.";

        return;

    }


    faults.forEach(function(fault) {

        const card = document.createElement("div");

        card.className = "record-card";


        const heading = document.createElement("h3");

        heading.textContent =
            fault.category;

        card.appendChild(heading);


        function addText(title, value) {

            const paragraph = document.createElement("p");

            paragraph.textContent = title + ": " + value;

            card.appendChild(paragraph);

        }


        addText("Location", fault.location);

        addText("Complaint", fault.description);

        addText("Status", fault.status);

        addText("Reported", fault.date);


        if (fault.status !== "Resolved") {

            const repairInput =
                document.createElement("textarea");

            repairInput.placeholder =
                "Enter repair details after maintenance...";

            repairInput.value =
                fault.repairNote || "";


            const resolveButton =
                document.createElement("button");

            resolveButton.textContent =
                "Confirm Recheck & Resolve";


            resolveButton.addEventListener("click", function() {

                if (!repairInput.value.trim()) {

                    alert(
                        "Please enter repair details first."
                    );

                    return;

                }


                fault.repairNote =
                    repairInput.value.trim();

                fault.status = "Resolved";

                fault.resolvedDate =
                    new Date().toLocaleString();


                saveData();

                displayHistory();

                updateDashboard();


                alert(
                    "Complaint marked as resolved successfully!"
                );

            });


            card.appendChild(repairInput);

            card.appendChild(resolveButton);

        } else {

            addText(
                "Repair Details",
                fault.repairNote
            );

            addText(
                "Resolved On",
                fault.resolvedDate
            );

        }


        container.appendChild(card);

    });

}


/* 15. INITIAL PAGE LOAD */

document.addEventListener("DOMContentLoaded", function() {

    updateDashboard();

    displayContactDetails();

    showPage("dashboard");

    console.log(
        "Clean-Check loaded successfully!"
    );

});

