/*=====================
      Color Picker
==========================*/
if(document.getElementById("colorPick")){
    var color_picker1 = document.getElementById("colorPick").value;
    document.getElementById("colorPick").onchange = function () {
        color_picker1 = this.value;
        document.body.style.setProperty("--theme-color", color_picker1);
        document.body.style.setProperty("--theme-color-rgb", color_picker1);
    };
}

/*========================
 Dark setting js
 ==========================*/
document.addEventListener('DOMContentLoaded', function() {
    const darkButton = document.getElementById("darkButton");
    const lightButton = document.getElementById("lightButton");
    const rtlButtons = document.querySelectorAll(".rtl");

    if (darkButton) {
        darkButton.addEventListener("click", function () {
            document.body.classList.remove("light");
            document.body.classList.add("dark");
            const colorLink = document.getElementById("color-link");
            if (colorLink) {
                colorLink.setAttribute("href", "../assets/css/dark.css");
            }
        });
    }

    if (lightButton) {
        lightButton.addEventListener("click", function () {
            document.body.classList.remove("dark");
            document.body.classList.add("light");
            const colorLink = document.getElementById("color-link");
            if (colorLink) {
                colorLink.setAttribute("href", "../assets/css/style.css");
            }
        });
    }

    /*========================
       RTL setting js
       ==========================*/
    rtlButtons.forEach(function(rtlButton) {
        rtlButton.addEventListener("click", function () {
            const htmlElement = document.documentElement;
            const rtlLink = document.getElementById("rtl-link");

            if (document.body.classList.contains("ltr")) {
                htmlElement.setAttribute("dir", "rtl");
                document.body.classList.remove("ltr");
                document.body.classList.add("rtl");
                if (rtlLink) {
                    rtlLink.setAttribute("href", "../assets/css/vendors/bootstrap.rtl.css");
                }
            } else {
                htmlElement.setAttribute("dir", "");
                document.body.classList.remove("rtl");
                document.body.classList.add("ltr");
                if (rtlLink) {
                    rtlLink.setAttribute("href", "../assets/css/vendors/bootstrap.css");
                }
            }
        });
    });
});