export default function timeAgo(inputDate:any) {
    const now = new Date();
    const date = new Date(inputDate);
    //@ts-ignore
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) {
        return seconds <= 0 ? "Just now" : `${seconds} seconds ago`;
    }

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
        return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }

    const days = Math.floor(hours / 24);
    if (days < 7) {
        return `${days} day${days > 1 ? "s" : ""} ago`;
    }

    const weeks = Math.floor(days / 7);
    if (weeks < 4) {
        return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
    }

    const months = Math.floor(days / 30.44); // Approximate days in a month
    if (months < 12) {
        return `${months} month${months > 1 ? "s" : ""} ago`;
    }

    const years = Math.floor(days / 365.25); // Approximate days in a year
    return `${years} year${years > 1 ? "s" : ""} ago`;
}

// Example usage
export const nextSubscribedDate = (dateString: any) => {
    const date = new Date(dateString);
    date.setMonth(date.getMonth() + 1); // Move to the next month

    const day = date.toLocaleString("en-US", { day: "2-digit" });
    const month = date.toLocaleString("en-US", { month: "short" });
    const year = date.toLocaleString("en-US", { year: "numeric" });

    return `${day} ${month} ${year}`;
  };
  export const currentDate = (dateString: any) => {
    const date = new Date(dateString);
    date.setMonth(date.getMonth()); // Move to the next month

    const day = date.toLocaleString("en-US", { day: "2-digit" });
    const month = date.toLocaleString("en-US", { month: "short" });
    const year = date.toLocaleString("en-US", { year: "numeric" });

    return `${day} ${month} ${year}`;
  };
  export const formatDate = (dateString: any) => {
    const date = new Date(dateString);

    return date
      .toLocaleString("en-US", {
        month: "short", // "Jan"
        day: "2-digit", // "24"
        year: "numeric", // "2023"
        hour: "2-digit",
        minute: "2-digit",
        hour12: true, // Enable 12-hour format
      })
      .replace(",", ""); // Remove extra comma
  };
  export function getFutureDateFormatted(monthsAhead: number): string {
  const today = new Date();
  const futureDate = new Date(today);
  futureDate.setMonth(futureDate.getMonth() + monthsAhead);

  const day = String(futureDate.getDate()).padStart(2, '0');
  const month = String(futureDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
  const year = futureDate.getFullYear();

  return `${day}/${month}/${year}`;
}
