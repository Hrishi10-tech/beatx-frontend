import { CBadge} from '@coreui/react-pro'
export const getBadgeBackground = (status, type) => {
    if (type === "device") {
      switch (status) {
        case "Assigned - Active":
        case "Assigned":
          return "#ECFDF3"; // Active background
        case "Un-Assigned - In-active":
          return "#FFF0E6"; // Inactive background
      }
    } else if (type === "study") {
      switch (status) {
        case "active":
          return "#ECFDF3"; // Active background
        case "inactive":
          return "#FFF0E6"; // Inactive background
      }
    }
  };
  
  export const getTextColor = (status, type) => {
    if (type === "device") {
      switch (status) {
        case "Assigned - Active":
        case "Assigned":
          return "#037847"; // Active text color
        case "Un-Assigned - In-active":
          return "#B91C1C"; // Inactive text color
      }
    } else if (type === "study") {
      switch (status) {
        case "active":
          return "#037847"; // Active text color
        case "inactive":
          return "#B91C1C"; // Inactive text color
      }
    }
  };
  
  export const getCircleColor = (status, type) => {
    if (type === "device") {
      switch (status) {
        case "Assigned - Active":
        case "Assigned":
          return "#14BA6D"; // Active circle color
        case "Un-Assigned - In-active":
          return "#DC2626"; // Inactive circle color
      }
    } else if (type === "study") {
      switch (status) {
        case "active":
          return "#14BA6D"; // Active circle color
        case "inactive":
          return "#DC2626"; // Inactive circle color
      }
    }
  };

  export const renderStatusBadge = (status, type) => (
    <CBadge
      shape="rounded-pill"
      style={{
        backgroundColor: getBadgeBackground(status, type),
        color: getTextColor(status, type),
      }}
    >
      <span
        style={{
          display: "inline-block",
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          backgroundColor: getCircleColor(status, type),
          marginRight: "8px",
        }}
      ></span>
      <span>{status}</span>
    </CBadge>
  );
  