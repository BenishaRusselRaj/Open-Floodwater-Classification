# Open Floodwater Classification
To classify open floodwater area.

## Methodology
1. Synthetic Aperture Radar (SAR) imagery collected from Sentinel - 1 GRD
2. Speckle filtering performed using Lee filter
3. Flood area classified using Simple thresholding and Otsu thresholding
4. Computation of flooded area

## Input
1. Sentinel - 1 GRD imagery
2. Indian Administrative borders shapefile for Assam

## Area Selection
Recent flash flood events of India were considered.  
Most prominent and recent one was the Assam Flash floods, along the Brahmaputra river basin, of 2026. It also had extensive post-flood study done by ISRO and also the Assam University, which would be valuable in validating the results. Hence, this event was chosen.  
The main districts affected were Golaghat, Jorhat, Majuli, Sivasagar and Charaideo.

## Temporal Range
The floods started on July 19, 2026 and reached its peak on 27-28 July.  
Sentinel - 1 has data for two dates in that range. July 27 was chosen as it corresponds to the peak flooding period.

## Link to Google Earth Engine Code/App
Code: https://code.earthengine.google.com/e3abed66d0d200ffff640d3569b81f83 <br>
App: https://magnetic-abode-464605-g1.projects.earthengine.app/view/assam-flood-2026

## Output
Three flood Inundation maps made using the different classification techniques.

## Personal Inferences from this project
1. The bands 'VV' and 'VH' are generally used interchangeably in all classification methods. Otsu thresholding uses 'VV'band. (?)
2. <>

## Future Direction
1. Plan to include Fuzzy C-Means method and comparing the performances.
2. Current understanding on Fuzzy C-Means: 

## Based on
Methodology selected is based on the remote sensing methodology section of the study titled "A critical review of flood risk assessment in Kerala Post-2018: Methodological approaches, gaps, and future directions" by Amrie Singh, Vijay Sreeparvathy, Sengupta Debdut, Maria Pregnolato, Nigel Wright, Journal of Hydrology: Regional Studies, Volume 58, 2025, 102262, ISSN 2214-5818, https://doi.org/10.1016/j.ejrh.2025.102262.

## Reference
1. Nath, A. J., Ghosh, S., Kour, S., Chowdhury, A., Sarkar, U., Hazarika, A., Nath, A. and Paul, A. (2026). Assam floods: A comprehensive situation assessment and roadmap for resilient recovery. Assam University, Silchar, India.
2. Assam 2026, ISRO BHUVAN Disaster Resources, https://bhuvan-app1.nrsc.gov.in/disaster/disaster.php?id=flood


## Contributor(s)
Benisha R.
