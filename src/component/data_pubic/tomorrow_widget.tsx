import React, { useEffect } from "react";

const TomorrowWidget: React.FC = () => {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://www.tomorrow.io/v1/widget/sdk/sdk.bundle.min.js";
    script.async = true;
    script.id = "tomorrow-sdk";

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="tomorrow"
         data-location-id="106583"
         data-language="EN"
         data-unit-system="METRIC"
         data-skin="light"
         data-widget-type="aqiMini"
         style={{ paddingBottom: "22px", position: "relative" , height: "22vh"}}>
      <a href="https://www.tomorrow.io/weather-api/"
         rel="nofollow noopener noreferrer"
         target="_blank"
         style={{ position: "absolute", bottom: 0, transform: "translateX(-50%)", left: "50%" }}>
        <img 
             alt="Powered by the Tomorrow.io Weather API"
             src="https://weather-website-client.tomorrow.io/img/powered-by.svg"
             width="250"
             height="18" />
      </a>
    </div>
  );
};

export default TomorrowWidget;
