import { CBadge} from '@coreui/react-pro'
export const getBadgeBackground = (status, type) => {
    if (type === "device") {
      switch (status) {
        case "Assigned - Active":
        case "Assigned":
          return "#ECFDF3";
        case "UnAssigned": 
        case "Un-Assigned - In-active":
          return "#FFF0E6";
        default:
          return "#E5E7EB"; 
      }
    } else if (type === "study") {
      switch (status) {
        case "active":
          return "#ECFDF3"; 
        case "inactive":
          return "#FFF0E6";
        default:
          return "#E5E7EB"; 
      }
    }
  };
  
  export const getTextColor = (status, type) => {
    if (type === "device") {
      switch (status) {
        case "Assigned - Active":
        case "Assigned":
          return "#037847";
        case "UnAssigned": 
        case "Un-Assigned - In-active":
          return "#B91C1C"; 
        default:
          return "#6B7280";
      }
    } else if (type === "study") {
      switch (status) {
        case "active":
          return "#037847"; 
        case "inactive":
          return "#B91C1C"; 
        default:
          return "#6B7280";
      }
    }
  };
  
  export const getCircleColor = (status, type) => {
    if (type === "device") {
      switch (status) {
        case "Assigned - Active":
        case "Assigned":
          return "#14BA6D";
        case "UnAssigned": 
        case "Un-Assigned - In-active":
          return "#DC2626"; 
        default:
          return "#9CA3AF";
      }
    } else if (type === "study") {
      switch (status) {
        case "active":
          return "#14BA6D"; 
        case "inactive":
          return "#DC2626"; 
        default:
          return "#9CA3AF";
      }
    }
  };

  export const normalizeStatus = (status) => {
    if (status === "Assigned - Active" || status === "Assigned") {
      return "Assigned";
    }
    if (status === "Un-Assigned - In-active") {
      return "UnAssigned";
    }
    return status; // Return the original status if it doesn't match any condition
  };

  export const renderStatusBadge = (status, type) => {
    if (status==='-') {
      return <span>-</span>; // Return just a dash if the status contains a hyphen
    }
  
    return (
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
  };
  
  