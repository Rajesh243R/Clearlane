import { useLocation, useNavigate } from "react-router-dom";
import {
  getBackFallbackPath,
  shouldShowBackButton,
} from "../utils/backNavigation";
import "../styles/back-button.css";

const BackButton = ({ inline = false }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (!shouldShowBackButton(pathname)) return null;

  const goBack = () => {
    const historyIndex = window.history.state?.idx;
    if (Number.isInteger(historyIndex) && historyIndex > 0) {
      navigate(-1);
      return;
    }

    navigate(
      getBackFallbackPath(pathname, sessionStorage.getItem("role")),
      { replace: true }
    );
  };

  return (
    <button
      type="button"
      className={`back-navigation${inline ? " back-navigation--inline" : ""}`}
      aria-label="Go back"
      title="Back"
      onClick={goBack}
    >
      <span aria-hidden="true">←</span>
    </button>
  );
};

export default BackButton;
