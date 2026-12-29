# Open Floodwater Classification
To classify open floodwater area.

## Methodology
1. Synthetic Aperture Radar (SAR) imagery collected from Sentinel - 1 Ground Range Detected (GRD)
2. Speckle filtering performed using Lee filter
3. Flood area classified using Simple thresholding and Otsu thresholding
4. Computation of flooded area

## Input
1. Sentinel - 1 GRD imagery
2. Indian Administrative borders shapefile for Assam

## Geographical Area
- Recent flash flood events of India were considered.  
- Most prominent and recent one was the Assam Flash floods of 2026, along the Brahmaputra river basin. It also had extensive post-flood study done by ISRO and also the Assam University, which would be valuable in understanding the event better. Hence, this event was chosen.  
- The main districts affected were Golaghat, Jorhat, Majuli, Sivasagar and Charaideo.  
- Open floodwater classification is considered as it is widely suggested as a good starting point.
- These regions are particularly better for such a classification as they are mostly rural settlements and agricultural land. Hence, the issue of tall tree canopy and dense vegetation affecting the classification is fairly eliminated in this particular scenario.
- Results from Sivasagar (Sibsagar) district are presented here.

## Temporal Range
The floods started on July 19, 2026 and reached its peak on 27-28 July.  
Sentinel - 1 has data for two dates in that range. July 27 was chosen as it corresponds to the peak flooding period.  
Dry Season in Assam is from December to February. This season reveals the area of actual water bodies rather than the boundaries being extended due to floods.  
A Map snapshot from dry season (January 11, 2026) has been chosen as a reference/base map for water bodies.

## Output
Three flood Inundation maps made using the different classification techniques.  
Flooded area calculation in hectares.

## Personal Inferences from this project
1. Sentinel - 1 imagery ('VV and 'VH' bands) is generally used because it is more convenient to access via Google Earth Engine.
2. Optical imagery is limited due to the presence of clouds.
4. The bands 'VV' (transmit vertical; receive vertical) and 'VH' (transmit vertical; receive horizontal) are basically backscatter waves. To classify open floodwater in a region with less dense vegetation and tall buildings like the one selected, VV is sufficient.
5. VV shows surface scattering (relatively flat surfaces like water, ice) and VH shows volume scattering (vegetation, forests, etc.).
6. GEE generally handles converting the raw intensity values of each pixel to dB values, which are basically log of those values, to get a smaller range of values to work with.
7. Speckle filtering is used to reduce noise that is inherent to SAR imagery, generally due to wave interference.
8. In simple thresholding, we provide a hard-coded threshold value, which is used to classify land and water.
9. In Otsu Thresholding, the histogram of all pixel values is plotted. We get two peaks: dark one for water and a bright one for land. Then we draw a boundary between the two peaks and classify the image based on its value relative to the boundary/threshold that we got.

## Future Direction
Plan to include Fuzzy C-Means method and comparing the performances.  
Fuzzy method is an unsupervised technique, meaning that you do not need labelled data to begin classification.  
Fuzzy method is better because it does not have clear, single boundary to classify the image into land or water. It accounts for misclassification of pixels due to scatter and reflection caused by terrain. So, instead of a clear yes/no, this method will return degrees/possibilities of belonging to one group or another.

## Based on
Methodology selected is based on the remote sensing methodology section of the study titled "A critical review of flood risk assessment in Kerala Post-2018: Methodological approaches, gaps, and future directions" by Amrie Singh, Vijay Sreeparvathy, Sengupta Debdut, Maria Pregnolato, Nigel Wright, Journal of Hydrology: Regional Studies, Volume 58, 2025, 102262, ISSN 2214-5818, https://doi.org/10.1016/j.ejrh.2025.102262.

## Reference
1. Nath, A. J., Ghosh, S., Kour, S., Chowdhury, A., Sarkar, U., Hazarika, A., Nath, A. and Paul, A. (2026). Assam floods: A comprehensive situation assessment and roadmap for resilient recovery. Assam University, Silchar, India.
2. Assam 2026, ISRO BHUVAN Disaster Resources, https://bhuvan-app1.nrsc.gov.in/disaster/disaster.php?id=flood


## Contributor(s)
Benisha R.
