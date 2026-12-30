import { createContext, useContext, useEffect, useState } from "react";
import { INTEREST_DOMAINS } from "../../../config/interestDomains";
import { upsertClans } from "../../clans/helpers/updateClanEntities";
import { useSetEntities } from "../../global/EntityProvider";
import { getExploreSections } from "../apis/exploreApis";
import { useNavigate } from "react-router-dom";

const ExploreContext = createContext(null);

export const ExploreProvider = ({ children }) => {
    const navigate = useNavigate();

    const [results, setResults] = useState(null);
    const [searching, setSearching] = useState(false);
    const [loadingExplore, setLoadingExplore] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeSection, setActiveSection] = useState("top");

    useEffect(() => {
        searching && navigate("search");
    }, [searching]);

    return (
        <ExploreContext.Provider
            value={{
                results,
                setResults,
                searching,
                setSearching,
                loadingExplore,
                searchTerm,
                setSearchTerm,
                activeSection,
                setActiveSection,
            }}
        >
            {children}
        </ExploreContext.Provider>
    );
};

export const useExplore = () => useContext(ExploreContext);
