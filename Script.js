// The code works in Google Earth Engine
// Need to include the shapefile of administrative borders of Assam in the assets tab


// var assamDistricts : Table '\\path-to-shapefile'
// type: FeatureCollection
// id: projects/magnetic-abode-464605-g1/assets/Assam-2026-Flood-Districts
// version: 1797954759223035
// columns: Object (8 properties)
// properties: Object (1 property)



var bandName = 'VV';
var dBValue = -18.5;
var SCALE = 30;
// Use these names: 'CHARAIDEO','SIBSAGAR','JORHAT','GOLAGHAT','MAJULI'
var oneName = 'SIBSAGAR';
var district = assamDistricts.filter(ee.Filter.eq('District', oneName));

// If all districts needed, uncomment next lines
//var oneName = 'CHARAIDEO, SIBSAGAR, JORHAT, GOLAGHAT, MAJULI';
//var district = assamDistricts;

var region = ee.FeatureCollection(district).geometry();

var collection = ee.ImageCollection('COPERNICUS/S1_GRD')
        .filter(ee.Filter.listContains('transmitterReceiverPolarisation', bandName))
        .filter(ee.Filter.eq('instrumentMode', 'IW'))
        .select(bandName)
        .filter(ee.Filter.or(ee.Filter.eq('orbitProperties_pass', 'DESCENDING'), ee.Filter.eq('orbitProperties_pass', 'ASCENDING')));



var referenceDates = ee.Filter.date('2026-06-28', '2026-06-29');
var floodDates = ee.Filter.date('2026-07-27', '2026-07-28');

var before = collection.filter(referenceDates).filterBounds(district);
var after = collection.filter(floodDates).filterBounds(district);

print(before);
print(after);

// var dates = before.aggregate_array('system:time_start')
//   .map(function(t) { return ee.Date(t).format('YYYY-MM-dd'); });
// print(dates);

// var day1 = after.filterDate('2026-07-27', '2026-07-28').mosaic().clip(district);
// Map.centerObject(district);
// Map.addLayer(day1, {bands: ['VV'], min: -25, max: 0}, 'Day 1');

var beforeImage = before.select(bandName).mosaic().clip(district);
var afterImage = after.select(bandName).mosaic().clip(district);

var before_filtered = ee.Image(toDB(LeeFilter(toNatural(beforeImage))));
var after_filtered = ee.Image(toDB(LeeFilter(toNatural(afterImage))));


//############################
// Simple Thresholding
//############################

var flood = before_filtered.gt(dBValue).and(after_filtered.lt(dBValue));
var floodMask = flood.updateMask(flood.eq(1));

var water = before_filtered.lt(dBValue).and(after_filtered.lt(dBValue));
var waterMask = water.updateMask(water.eq(1));

//############################
// Otsu Thresholding
//############################

var initialThreshold = -16; 


function getOtsuThreshold(image, label) {
  image = image.rename(bandName);


  var rough = image.lt(initialThreshold);
  var canny = ee.Algorithms.CannyEdgeDetector({image: rough, threshold: 0.5, sigma: 0});

  var longEdges = canny.gt(0).selfMask().connectedPixelCount(100, true).gte(10).unmask(0);
  var edgeBuffer = longEdges.focalMax(100, 'square', 'meters');

  var histogram = ee.Dictionary(image.updateMask(edgeBuffer).reduceRegion({
    reducer: ee.Reducer.histogram(255, 0.1),
    geometry: region,
    scale: SCALE,
    maxPixels: 1e10,
    tileScale: 16
  }).get(bandName));

  var threshold = otsu(histogram);


  print(label + ' Otsu threshold (dB):', threshold);
  print(ui.Chart.array.values(
      ee.Array(histogram.get('histogram')), 0,
      ee.Array(histogram.get('bucketMeans')))
    .setChartType('ColumnChart')
    .setOptions({
      title: label + ' histogram (near water edges)',
      hAxis: {title: 'Backscatter (dB)'},
      vAxis: {title: 'Pixel count'},
      legend: {position: 'none'}
    }));

  return threshold;
}


function otsu(histogram) {
  var counts = ee.Array(histogram.get('histogram'));
  var means = ee.Array(histogram.get('bucketMeans'));
  var size = means.length().get([0]);
  var total = counts.reduce(ee.Reducer.sum(), [0]).get([0]);
  var sum = means.multiply(counts).reduce(ee.Reducer.sum(), [0]).get([0]);
  var mean = sum.divide(total);

  var bss = ee.List.sequence(1, size.subtract(1)).map(function(i) {
    var aCounts = counts.slice(0, 0, i);
    var aCount = aCounts.reduce(ee.Reducer.sum(), [0]).get([0]);
    var aSum = means.slice(0, 0, i).multiply(aCounts)
                    .reduce(ee.Reducer.sum(), [0]).get([0]);
    var aMean = aSum.divide(aCount);
    var bCount = total.subtract(aCount);
    var bMean = sum.subtract(aSum).divide(bCount);

    return aCount.multiply(aMean.subtract(mean).pow(2))
      .add(bCount.multiply(bMean.subtract(mean).pow(2)));
  });

  return means.slice(0, 0, -1).sort(ee.Array(bss)).get([-1]);
}

var beforeThreshold = getOtsuThreshold(before_filtered, 'Before');
var afterThreshold = getOtsuThreshold(after_filtered, 'After');

var beforeWater = before_filtered.lt(beforeThreshold);
var afterWater = after_filtered.lt(afterThreshold);

var otsuFlood = afterWater.and(beforeWater.not()).selfMask();
var otsuPermanent = afterWater.and(beforeWater).selfMask();



// //############################
// // Fuzzy C-Means
// //############################

// !! Need to update !!



//############################
// Map Visulaization
//############################


Map.centerObject(district, 10);
// Map.addLayer(beforeImage, {min: -25, max: 0}, 'Before');
// Map.addLayer(afterImage, {min: -25, max: 0}, 'After');
Map.addLayer(before_filtered, {min: -25, max: 0}, 'Before (Speckle filtered)');
Map.addLayer(after_filtered, {min: -25, max: 0}, 'After (Speckle filtered)');
Map.addLayer(floodMask, {palette:['Red']},'Flood Inundation');
Map.addLayer(waterMask, {palette:['Blue']}, 'Water Body');


//############################
// Stats
//############################

function areaHa(mask) {
  var stats = mask.rename('flood')
    .multiply(ee.Image.pixelArea())
    .reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: region,
      scale: SCALE,
      maxPixels: 1e13,
      tileScale: 4
    });
  return ee.Number(stats.get('flood')).divide(10000).round();
}

print('Total District Area (Ha)', region.area(1).divide(10000).round());
print('Flooded Area, simple (Ha)', areaHa(floodMask));
print('Flooded Area, Otsu (Ha)', areaHa(otsuFlood));


var legend = ui.Panel({
  style: {
    position: 'bottom-left',
    padding: '8px 15px'
  }
});
 

var legendTitle = ui.Label({
  value: 'Legend',
  style: {
    fontWeight: 'bold',
    fontSize: '18px',
    margin: '0 0 4px 0',
    padding: '0'
    }
});
 

legend.add(legendTitle);
 

var makeRow = function(color, name) {
 
     
      var colorBox = ui.Label({
        style: {
          backgroundColor: color,
          
          padding: '8px',
          margin: '0 0 4px 0'
        }
      });
 
      
      var description = ui.Label({
        value: name,
        style: {margin: '0 0 4px 6px'}
      });
 
      
      return ui.Panel({
        widgets: [colorBox, description],
        layout: ui.Panel.Layout.Flow('horizontal')
      });
};
 
Map.addLayer(otsuFlood, {palette: ['Orange']}, 'Flood Inundation (Otsu)');
Map.addLayer(otsuPermanent, {palette: ['Cyan']}, 'Water Body (Otsu)');

var palette = ['Red', 'Blue', 'Orange', 'Cyan'];
var names = ['Flood (simple)', 'Water Body (simple)',
             'Flood (Otsu)', 'Water Body (Otsu)'];

for (var i = 0; i < names.length; i++) {
  legend.add(makeRow(palette[i], names[i]));
}
 

Map.add(legend);


var title = ui.Panel({
  style: {
    position: 'top-center',
    padding: '8px 15px'
  }
});
 

var mapTitle = ui.Label({
  value: 'Flood Inundation in '+ oneName + ' District(s) of Assam',
  style: {
    fontWeight: 'bold',
    fontSize: '18px',
    margin: '0 0 4px 0',
    padding: '0'
    }
});
 
title.add(mapTitle);
Map.add(title);



//##################################
// Speckle Filtering Functions (Lee)
//##################################



function LeeFilter(img) {
  var KERNEL_SIZE = 7; 
  var ENL = 4.4;       
  var sigmaV2 = 1.0 / ENL; 

  var kernel = ee.Kernel.square(KERNEL_SIZE / 2, 'pixels', false);

  var mean = img.reduceNeighborhood(ee.Reducer.mean(), kernel);
  var variance = img.reduceNeighborhood(ee.Reducer.variance(), kernel);


  var varX = variance.subtract(mean.pow(2).multiply(sigmaV2))
                     .divide(1 + sigmaV2)
                     .max(0);

  
  var b = varX.divide(variance);

  return mean.add(b.multiply(img.subtract(mean)))
             .rename(bandName)
             .updateMask(img.mask());
}


function toNatural(img) {
  return ee.Image(10.0).pow(img.select(0).divide(10.0));
}


function toDB(img) {
  return ee.Image(img).log10().multiply(10.0);
}
