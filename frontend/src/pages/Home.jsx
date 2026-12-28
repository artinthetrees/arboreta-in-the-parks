import React, { useEffect, useState, useRef, useMemo } from "react"
import reactLogo from '../assets/react.svg';
import viteLogo from '../assets/vite.svg';
import heroImg from '../assets/hero.png';
import sandyStream from '../assets/sandystream.png'
import '../App.css';

import { MapContainer, WMSTileLayer, TileLayer, LayersControl, Marker, Popup, useMap, useMapEvents, GeoJSON, FeatureGroup, Polygon, LayerGroup } from "react-leaflet"
import L from 'leaflet';

import 'leaflet/dist/leaflet.css';

//

// Import icons using Vite's URL asset loader
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Delete the broken default internal function and merge the new paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

//

export function GeoJsonSummaryTable({ features, speciesKey, conditionKey, conditionValues = false, onCellClick, activeFilter }) {
  if (!features || features.length === 0) return <p>No data available</p>;

  // Count items by looking inside the properties object
  const counts = features.reduce((acc, feature) => {
    const properties = feature.properties || {};
    const species = properties[speciesKey];
    const condition = properties[conditionKey];

    //
    const intSpecies = species || "Unknown";
    const finalSpecies = intSpecies.startsWith("Unknown")
      ? "N/A"
      : intSpecies;
    const finalCondition = condition || "N/A";

    acc[finalSpecies] = acc[finalSpecies] || {};
    acc[finalSpecies][finalCondition] = (acc[finalSpecies][finalCondition] || 0) + 1;
    //

    return acc;
  }, {});

  console.log("counts: ", counts)

  //
  const conditionsList = conditionValues ? conditionValues : Array.from(
    new Set(
      features.map((feature) => feature.properties?.[conditionKey] || "N/A")
    )
  );

  console.log("conditionsList: ", conditionsList)
  //

  // Pre-calculate row totals and sort species descending
  const speciesList = Object.keys(counts).sort((a, b) => {
    const totalA = conditionsList.reduce((sum, cond) => sum + (counts[a][cond] || 0), 0);
    const totalB = conditionsList.reduce((sum, cond) => sum + (counts[b][cond] || 0), 0);

    //
    if (a === "N/A") return 1;  // Push "Unknown" row to bottom
    if (b === "N/A") return -1; // Push "Unknown" row to bottom
    return totalB - totalA;         // Otherwise, sort high to low
    //
  });

  console.log("speciesList: ", speciesList)

  //
  let grandTotal = 0;
  const columnTotals = conditionsList.reduce((acc, cond) => {
    const totalForCond = speciesList.reduce((sum, species) => sum + (counts[species][cond] || 0), 0);
    acc[cond] = totalForCond;
    grandTotal += totalForCond;
    return acc;
  }, {});
  //

  // Helper function to safely execute callback if provided
  const handleClick = (type, details) => {
    if (typeof onCellClick === 'function') {
      onCellClick({ type, ...details });
    }
  };

  return (
    <table>
      <thead>
        <tr>
          <th style={{ textTransform: 'capitalize' }}>{speciesKey}</th>

          {/* Column Header Click */}
          {conditionsList.map((cond) => {
            // Highlight entire column header if it's the active column filter
            const isColumnActive = activeFilter?.type === 'column_header' && activeFilter?.condition === cond;
            return (
              <th
                key={cond}
                style={{
                  cursor: 'pointer',
                  backgroundColor: isColumnActive ? '#bbdefb' : 'transparent',
                  transition: 'background-color 0.2s'
                }}
                onClick={() => handleClick('column_header', { condition: cond })}
              >
                {cond}
              </th>
            );
          })}

          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        {speciesList.map((species) => {
          // const rowTotal = conditionsList.reduce((sum, cond) => {
          //   return sum + (counts[species][cond] || 0);
          // }, 0);

          const rowTotal = conditionsList.reduce((sum, cond) => sum + (counts[species][cond] || 0), 0);

          // Check if this row is explicitly selected via row label clicking
          const isRowActive = activeFilter?.type === 'row_label' && activeFilter?.species === species;

          return (
            <tr
              key={species}
              style={{
                // Color the whole row if row label clicked, or keep transparent
                backgroundColor: isRowActive ? '#e3f2fd' : 'transparent',
                transition: 'background-color 0.2s'
              }}
            >
              {/* Row Label */}
              <td
                style={{ cursor: 'pointer', fontWeight: species === 'Unknown' ? 'italic' : 'normal' }}
                onClick={() => handleClick('row_label', { species })}
              >
                {species}
              </td>

              {/* Standard Data Cell Click */}
              {conditionsList.map((cond) => {
                // Highlight single cell if explicitly clicked, or if its container column/row is active
                const isCellExplicitlyActive = activeFilter?.type === 'data_cell' && activeFilter?.species === species && activeFilter?.condition === cond;
                const isCellPartiallyActive = (activeFilter?.type === 'row_label' && activeFilter?.species === species) || (activeFilter?.type === 'column_header' && activeFilter?.condition === cond);

                let cellBg = 'transparent';
                if (isCellExplicitlyActive) cellBg = '#90caf9'; // Stronger highlight for exact cell match
                else if (isCellPartiallyActive) cellBg = '#f1f8ff'; // Subtle highlight for cross-section components

                return (
                  <td
                    key={cond}
                    style={{
                      cursor: 'pointer',
                      backgroundColor: cellBg,
                      transition: 'background-color 0.2s'
                    }}
                    onClick={() => handleClick('data_cell', { species, condition: cond, value: counts[species][cond] || 0 })}
                  >
                    {counts[species][cond] || 0}
                  </td>

                );
              })}

              {/* Row Total */}
              <td><strong>{rowTotal}</strong></td>

            </tr>
          );
        })}
        <tr>
          {/* Bottom Left Total Label Click */}
          <td
            // style={{ cursor: 'pointer' }}
            onClick={() => handleClick('footer_label', { label: 'Total' })}
          >
            <strong>Total</strong>
          </td>

          {/* Column Total Cell Click */}
          {conditionsList.map((cond) => (
            <td
              key={cond}
              // style={{ cursor: 'pointer' }}
              onClick={() => handleClick('column_total_cell', { condition: cond, total: columnTotals[cond] })}
            >
              <strong>{columnTotals[cond]}</strong>
            </td>
          ))}

          {/* Grand Total Cell Click */}
          <td
            // style={{ cursor: 'pointer' }}
            onClick={() => handleClick('grand_total_cell', { total: grandTotal })}
          >
            <strong>{grandTotal}</strong>
          </td>
          {/* <td><strong>Total</strong></td>
          {conditionsList.map((cond) => (
            <td key={cond}><strong>{columnTotals[cond]}</strong></td>
          ))}
          <td><strong>{grandTotal}</strong></td> */}
        </tr>
      </tbody>
    </table>
  );
}

function ParkSelect({ setFilterVal, parkNames = [] }) {
  const handleInputChange = (e) => {
    const inputValue = e.target.value;

    // Allow the user to clear the input field entirely
    if (inputValue === "") {
      setFilterVal("");
      return;
    }

    // Check if the typed value matches a valid park name
    const isValidPark = parkNames.some(dict => dict.name === inputValue);

    // Only pass it up to the parent if it's a real match
    if (isValidPark) {
      setFilterVal(inputValue);
    }
  };

  return (
    <>
      <label htmlFor="parkSelect" className="fs-3">
        <b>Filter by park:</b>{" "}
      </label>

      <input
        list="parkOptions"
        id="parkSelect"
        className="form-control form-control-lg mb-3"
        placeholder="Type to search parks..."
        onChange={handleInputChange}
      />

      <datalist id="parkOptions">
        {parkNames.map((dict) => (
          <option value={dict.name} key={dict.name} />
        ))}
      </datalist>
    </>
  );
}

// 2. AUTO-ZOOM TO GEOJSON
function ZoomToGeoJSON({ geoJsonData }) {
  const map = useMap();
  const geoJsonRef = useRef(null);

  useEffect(() => {
    if (geoJsonData && geoJsonRef.current) {
      const bounds = geoJsonRef.current.getBounds();
      if (bounds.isValid()) {
        // Added animate: false to make the view update instant
        map.fitBounds(bounds, { padding: [50, 50], animate: false });
      }
    }
  }, [map, geoJsonData]);

  if (!geoJsonData) return null;

  return (
    <GeoJSON
      ref={geoJsonRef}
      data={geoJsonData}
      style={{ color: 'purple', weight: 3 }}
    />
  );
}


function ZoomTracker({ setConstZoom }) {
  const map = useMap();
  const [zoomLevel, setZoomLevel] = useState(() => map.getZoom());

  useEffect(() => {
    if (!map) return;

    // Force update when any zoom or movement ends (manual or programmatic)
    const handleZoom = () => {
      const currentZoom = map.getZoom();
      setZoomLevel(currentZoom);
      setConstZoom(currentZoom);
    };

    map.on('zoomend moveend', handleZoom);

    // Sync initial zoom immediately on mount
    handleZoom();

    // Clean up event listeners on unmount
    return () => {
      map.off('zoomend moveend', handleZoom);
    };
  }, [map, setConstZoom]);

  return (
    <div style={{
      position: 'absolute', bottom: '20px', left: '20px', zIndex: 1000,
      background: 'white', padding: '8px 12px', borderRadius: '4px',
      boxShadow: '0 2px 5px rgba(0,0,0,0.3)', fontWeight: 'bold'
    }}>
      Current Zoom: {zoomLevel}
    </div>
  );
}

const apiUrl = import.meta.env.VITE_API_URL;
const appTitle = import.meta.env.VITE_APP_TITLE;
const parkNamesEndpoint = apiUrl ? `${apiUrl}/park-names/` : null

function App() {

  console.log(apiUrl);
  console.log(appTitle);

  if (import.meta.env.DEV) {
    console.log('Running in development mode');
  }

  const [constZoom, setConstZoom] = useState(null);

  const [parkNames, setParkNames] = useState([])

  const [parkName, setParkName] = useState(null)
  const [treesInParkData, setTreesInParkData] = useState(null)
  const [treesInParkDataloading, setTreesInParkDataLoading] = useState(true);

  // Store the active filter constraint - filter trees in park by table click. null means "show everything"
  const [activeFilter, setActiveFilter] = useState(null);

  const parkNameApiSafe = parkName ? parkName.replaceAll(" ", "+") : null
  const treesInParkEndpoint = parkNameApiSafe ? `${apiUrl}/trees-in-park/?name=${parkNameApiSafe}` : null

  const mapInitialCenter = [41.88, -87.62]
  const mapInitialZoom = 10
  const crownConditionValues = ["Good", "Fair", "Poor", "Dead", "N/A"]
  const speciesKey = "common_name"
  const conditionKey = "crown_condition"

  // set up a useEffect hook to run a fetch of park names list any time the site reloads
  useEffect(() => {
    // Guard clause: Stop immediately if the URL is null
    if (!parkNamesEndpoint) {
      console.warn('Skipping fetch: parkNamesEndpoint is not ready or is invalid:', parkNamesEndpoint);
      return;
    }

    fetch(parkNamesEndpoint)
      .then((res) => {
        console.log('Status:', res.status);
        return res.json()
      })
      .then((data) => {
        // console.log('Data:', data);
        setParkNames(data);
      })
      .catch(error => console.error('Error:', error)); // Log errors
  }, [parkNamesEndpoint])

  // set up a useEffect hook to run a fetch of trees in park data any time the trees in park endpoint (really the park name) const changes
  useEffect(() => {
    fetch(treesInParkEndpoint)
      .then((res) => {
        console.log('Status:', res.status);
        return res.json()
      })
      .then((data) => {
        // console.log('Data:', data);
        setTreesInParkData(data);
        setTreesInParkDataLoading(false)
      })
      .catch((err) => {
        console.error('Error:', err);
        setTreesInParkDataLoading(false);
      });
  }, [treesInParkEndpoint])

  // parkName set by user selection from dropdown  
  console.log("park name: ", parkName)

  const parkGeomType = treesInParkData ? treesInParkData.features[0].geometry.type : undefined
  const parkGeom = treesInParkData ? treesInParkData.features[0].geometry.coordinates : undefined
  const numTreesInPark = treesInParkData ? treesInParkData.features[0].properties.contained_trees.features.length : undefined
  const treesInParkGeoJson = treesInParkData ? treesInParkData.features[0].properties.contained_trees : undefined
  const treesInParkList = treesInParkData ? treesInParkData.features[0].properties.contained_trees.features : undefined

  console.log("number of tree inventory points in park: ", numTreesInPark)

  //
  // 1. Compute the filtered features dynamically based on table selections
  const filteredFeatures = useMemo(() => {
    if (!treesInParkList) return [];
    if (!activeFilter) return treesInParkList;

    return treesInParkList.filter((feature) => {
      const props = feature.properties || {};
      const intFeatureSpecies = props[speciesKey] || "Unknown";
      const featureSpecies = intFeatureSpecies.startsWith("Unknown")
        ? "N/A"
        : intFeatureSpecies;
      const featureCondition = props[conditionKey] || "N/A";

      switch (activeFilter.type) {
        case 'data_cell':
          // Must match both row and column precisely
          return featureSpecies === activeFilter.species && featureCondition === activeFilter.condition;
        case 'row_label':
          // Match all items in this row
          return featureSpecies === activeFilter.species;
        case 'column_header':
          // Match all items in this column
          return featureCondition === activeFilter.condition;
        default:
          return true;
      }
    });
  }, [treesInParkList, activeFilter, speciesKey, conditionKey]);
  //

  // 2. Handle click events coming from the table
  const handleTableClick = (clickEvent) => {
    const { type } = clickEvent;

    // Elements that are valid for spatial filtering
    if (['data_cell', 'row_label', 'column_header'].includes(type)) {
      setActiveFilter(clickEvent);
    }
  };

  // 3. Helper layout string to describe the active filter state to users
  const getFilterDescription = () => {
    if (!activeFilter) return "Showing all features";
    if (activeFilter.type === 'data_cell') {
      return `Filtering for ${activeFilter.species} (${activeFilter.condition})`;
    }
    if (activeFilter.type === 'row_label') {
      return `Filtering for all ${activeFilter.species}`;
    }
    if (activeFilter.type === 'column_header') {
      return `Filtering for all items marked ${activeFilter.condition}`;
    }
    return "Filtered view";
  };

  const uniqueItems = (list, keyFn) => list.reduce((resultSet, item) =>
    resultSet.add(typeof keyFn === 'string' ? item[keyFn] : keyFn(item)),
    new Set);

  const uniqueItemsNonNull_n = (list, keyFn) => list.reduce((resultSet, item) =>
    (v => v !== null && v !== undefined && v !== "" && !v.startsWith("Unknown") ? resultSet.add(v) : resultSet)
      (typeof keyFn === 'string' ? item["properties"][keyFn] : keyFn(item)),
    new Set).size;

  const uniqueItemsNonNull = (list, keyFn) => list.reduce((resultSet, item) =>
    (v => v !== null && v !== undefined && v !== "" && !v.startsWith("Unknown") ? resultSet.add(v) : resultSet)
      (typeof keyFn === 'string' ? item["properties"][keyFn] : keyFn(item)),
    new Set);

  console.log("number of tree types in park: ", treesInParkData ? uniqueItemsNonNull_n(treesInParkList, 'common_name') : undefined);
  console.log("tree types in park: ", treesInParkData ? uniqueItemsNonNull(treesInParkList, 'common_name') : undefined);

  // 1. Get the frequency count of each key value (ignoring empty strings)
  const calcValueCounts = (list, key) => list.reduce((acc, obj) => {
    const value = obj["properties"][key];

    if (value !== "" && !value.startsWith("Unknown")) {
      acc[value] = (acc[value] || 0) + 1;
    }

    return acc;
  }, {});

  console.log("value counts: ", treesInParkData ? calcValueCounts(treesInParkList, "common_name") : undefined)
  const treeTypeValueCounts = treesInParkData ? calcValueCounts(treesInParkList, "common_name") : undefined
  const treeTypeUniqueCount = treesInParkData ? Object.keys(treeTypeValueCounts).length : undefined

  // // Get total number of permits across all community areas in the selected year
  // const totalPermits = currentYearData.reduce((accumulator, currentItem) => {
  //   return accumulator + currentItem.num_permits;
  // }, 0); // 0 is the initialValue
  // console.log('Total Permits:', totalPermits); 

  // // Get max number of permits in a single community area in the selected year
  // const maxPermits = Math.max(...currentYearData.map(item => item.num_permits));
  // console.log('Max Permits:', maxPermits); 

  // // Get quartiles of percent permits 
  // const getQuartiles = (arr, key) => {
  //   // 1. Extract key values from each dictionary in array of dictionaries and sort values numerically
  //   const values = arr.map(item => item[key]).sort((a, b) => a - b);

  //   const quantile = (sortedArr, q) => {
  //     const pos = (sortedArr.length - 1) * q;
  //     const base = Math.floor(pos);
  //     const rest = pos - base;
  //     if (sortedArr[base + 1] !== undefined) {
  //       return sortedArr[base] + rest * (sortedArr[base + 1] - sortedArr[base]);
  //     } else {
  //       return sortedArr[base];
  //     }
  //   };

  //   return {
  //     "q1": quantile(values, 0.25),
  //     "q2": quantile(values, 0.50), // Median
  //     "q3": quantile(values, 0.75)
  //   };
  // };

  // const permitPercentQuartiles = getQuartiles(currentYearData,'percent_permits')
  // console.log('Percent Permits Quartiles:', permitPercentQuartiles);

  // define a fx that determines which quartile of num/percent of permits a ca is in 
  // and assigns it a color based on its quartile
  function getColor(percentageOfPermits) {

    const communityAreaColors = ["#eff3ff", "#bdd7e7", "#6baed6", "#2171b5"]

    if (percentageOfPermits <= permitPercentQuartiles.q1) {
      return communityAreaColors[0];
    } else if (percentageOfPermits <= permitPercentQuartiles.q2) {
      return communityAreaColors[1];
    } else if (percentageOfPermits <= permitPercentQuartiles.q3) {
      return communityAreaColors[2];
    } else {
      return communityAreaColors[3];
    }

  }

  // // define a fx that will run for each ca feature in the ca geojson to get the data 
  // // stored for that ca in the ca backend model/db and use that data to display 
  // // information specific to each ca on the frontend
  // function setAreaInteraction(feature, layer) {

  //   const ca_name = feature?.properties?.community || "Unknown";
  //   const ca_model_data = currentYearData.find(ca_entry => ca_entry.name === ca_name);

  //   const ca_model_data_str = JSON.stringify(ca_model_data, null, 2)
  //   const ca_num_permits_str = ca_model_data.num_permits.toString()

  //   let pop_up_str = `${ca_name}<br>Permits: ${ca_num_permits_str}`;
  //   let ca_color = getColor(ca_model_data.percent_permits)

  //   layer.setStyle({
  //     fillColor: ca_color, // Fill color based on quartile of permits issued
  //     fillOpacity: 0.5,    // Semi-transparent
  //     color: '#000000',    // Border color
  //     weight: 2            // Border weight
  //   })
  //   layer.on("mouseover", () => {
  //     layer.bindPopup(pop_up_str)
  //     layer.openPopup()
  //   })
  // }

  // define a fx that will run for each ca feature in the ca geojson to get the data 
  // stored for that ca in the ca backend model/db and use that data to display 
  // information specific to each ca on the frontend
  function setEachTree(feature, layer) {

    const model_data = feature?.properties || "Unknown";

    const model_data_str = JSON.stringify(model_data, null, 2)

    // let pop_up_str = `${ca_name}<br>Permits: ${ca_num_permits_str}`;
    // let ca_color = getColor(ca_model_data.percent_permits)

    // layer.setStyle({
    //   fillColor: ca_color, // Fill color based on quartile of permits issued
    //   fillOpacity: 0.5,    // Semi-transparent
    //   color: '#000000',    // Border color
    //   weight: 2            // Border weight
    // })
    layer.on("mouseover", () => {
      layer.bindPopup(model_data_str)
      layer.openPopup()
    })
  }

  return (
    <>
      <section id="center">
        {/* <div className="hero">
          <img src={sandyStream} className="base" width="170" height="170" alt="" />
        </div> */}
        <div>
          {/* <h1>Arboreta in the Parks</h1> */}
          <h1>{appTitle}</h1>
          <p className="fs-4">
            A web application to help Chicago Park District Park Stewards attain and maintain arboretum status at their park. It tracks progress towards identification of 25 unique tree types as necessary to apply for arboretum status and maintenance of these trees in good conditions, and provides a publicly available map of park trees by type.
          </p>
          <p className="fs-4">
            Not all parks currently have trees inventoried.
          </p>
          <p className="fs-4">
            <b>Check out a few parks that are currently going for arboretum status and have at least some trees inventoried:</b>
          </p>
          <ul className="centered-list">
            <li>Horner (Henry)</li>
            <li>Independence</li>
            <li>Humboldt (Baron Von)</li>
          </ul>
        </div>
        <ParkSelect filterVal={parkName} setFilterVal={setParkName} parkNames={parkNames} />
        {/* <p className="fs-4">
          <b>Restaurant permits issued this year:</b> { totalPermits }
        </p> */}
        {treesInParkData && (
          <p className="fs-4">
            <b>Number of unique tree types identified in this park:</b> {treeTypeUniqueCount}
          </p>
        )}
        {treesInParkData && treeTypeUniqueCount !== 0 && (
          <GeoJsonSummaryTable
            features={treesInParkList}
            speciesKey={speciesKey}
            conditionKey={conditionKey}
            conditionValues={crownConditionValues}
            onCellClick={handleTableClick}
            activeFilter={activeFilter}
          />
        )}
        {/* Control / Breadcrumb Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f5f5f5', padding: '10px 20px', borderRadius: '4px' }}>
          <span><strong>Active Filter:</strong> {getFilterDescription()} ({filteredFeatures.length} visible)</span>
          {activeFilter && (
            <button
              onClick={() => setActiveFilter(null)}
              style={{ padding: '6px 12px', cursor: 'pointer', backgroundColor: '#e0e0e0', border: '1px solid #ccc', borderRadius: '4px' }}
            >
              Clear Filter
            </button>
          )}
        </div>
        <MapContainer
          id="city-map"
          center={mapInitialCenter}
          zoom={mapInitialZoom}
          maxZoom={23}
        >
          <LayersControl position="topright">


            {/* Open Street Map */}
            <LayersControl.BaseLayer name="OpenStreetMap">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                // url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png"
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={23}       /* Matches the MapContainer maxZoom to allow deeper zooming */
                maxNativeZoom={18}
              />
            </LayersControl.BaseLayer>

            {/* Esri Satellite */}
            <LayersControl.BaseLayer name="Satellite (Esri)">
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                maxZoom={23}       /* Matches the MapContainer maxZoom to allow deeper zooming */
                maxNativeZoom={18}
                attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              />
            </LayersControl.BaseLayer>

            {/* Google Satellite */}
            <LayersControl.BaseLayer checked name="Satellite (Google)">
              <LayerGroup>
                {/* Base Satellite Imagery */}
                <TileLayer
                  url='https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'
                  maxZoom={23}
                  maxNativeZoom={20}
                  subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
                  attribution="&copy; Google Maps"
                />
                {/* Transparent Hybrid Overlay (Labels, Boundaries & Roads) */}
                <TileLayer
                  url="https://{s}.google.com/vt/lyrs=h&x={x}&y={y}&z={z}"
                  subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
                  maxZoom={23}
                  maxNativeZoom={20}
                />
              </LayerGroup>

            </LayersControl.BaseLayer>

            {/* Alternative Base Map */}
            {/* <LayersControl.BaseLayer name="CartoDB Light">
              <TileLayer
                attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                subdomains='abcd'
              />
            </LayersControl.BaseLayer> */}

            {/* <LayersControl.Overlay name="CA with counts">
              {currentYearData.length > 0 ? (
                <GeoJSON
                  data={COMMUNITY_AREAS}
                  onEachFeature={setAreaInteraction}
                  key={testyearlyDataEndpoint}
                />
              ) : null}
            </LayersControl.Overlay> */}

            {/* <ZoomToBounds data={parkGeom} /> */}

            <LayersControl.Overlay checked name="park boundary">
              {/* 
                The key prop forces React to completely recreate the layer 
                instead of updating it silently when geoJsonData switches from null to loaded
              */}
              {treesInParkData && (
                <ZoomToGeoJSON
                  key={JSON.stringify(treesInParkData)}
                  geoJsonData={treesInParkData}
                />
              )}
            </LayersControl.Overlay>

            {/* <LayersControl.Overlay checked name="trees in park">
              {treesInParkGeoJson ? (
                <GeoJSON
                  key={JSON.stringify(treesInParkGeoJson)}
                  data={treesInParkGeoJson}
                  onEachFeature={setEachTree}
                // onEachFeature={setAreaInteraction}

                />
              ) : null}
            </LayersControl.Overlay> */}
            <LayersControl.Overlay checked name="trees in park">
              {treesInParkGeoJson ? (
                <GeoJSON
                  key={JSON.stringify(treesInParkGeoJson) + JSON.stringify(activeFilter)}
                  data={{ type: "FeatureCollection", features: filteredFeatures }}
                  onEachFeature={setEachTree}
                // onEachFeature={setAreaInteraction}

                />
              ) : null}
            </LayersControl.Overlay>

            <ZoomTracker setConstZoom={setConstZoom} />

          </LayersControl>
        </MapContainer>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Find code for this project here:</p>
          <ul>
            <li>
              <a href="https://github.com/artinthetrees/arboreta-in-the-parks" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub repo for this project
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with me</h2>
          <p>Find me here:</p>
          <ul>
            <li>
              <a href="https://github.com/artinthetrees" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/andreatentner/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#linkedin-icon"></use>
                </svg>
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  );
}

export default App;
