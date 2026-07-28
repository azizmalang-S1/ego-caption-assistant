export const verbTemplates = [

{
verb:"Pick up",
template:"Pick up the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Put",
template:"Put the {item} on the {location}{hand}",
needLocation:true,
needHand:true,
},

{
verb:"Move",
template:"Move the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Place",
template:"Place the {item} on the {location}{hand}",
needLocation:true,
needHand:true,
},

{
verb:"Remove",
template:"Remove the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Take out",
template:"Take out the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Insert",
template:"Insert the {item} into the {location}{hand}",
needLocation:true,
needHand:true,
},

{
verb:"Open",
template:"Open the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Close",
template:"Close the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Fold",
template:"Fold the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Unfold",
template:"Unfold the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Rotate",
template:"Rotate the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Flip",
template:"Flip the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Turn",
template:"Turn the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Push",
template:"Push the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Pull",
template:"Pull the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Slide",
template:"Slide the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Drag",
template:"Drag the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Lift",
template:"Lift the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Lower",
template:"Lower the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Hold",
template:"Hold the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Release",
template:"Release the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Grab",
template:"Grab the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Drop",
template:"Drop the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Stack",
template:"Stack the {item} on the {location}{hand}",
needLocation:true,
needHand:true,
},

{
verb:"Hang",
template:"Hang the {item} on the {location}{hand}",
needLocation:true,
needHand:true,
},

{
verb:"Zip",
template:"Zip the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Unzip",
template:"Unzip the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Tie",
template:"Tie the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Untie",
template:"Untie the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Cut",
template:"Cut the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Wipe",
template:"Wipe the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Clean",
template:"Clean the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Pour",
template:"Pour {item} into the {location}{hand}",
needLocation:true,
needHand:true,
},

{
verb:"Fill",
template:"Fill the {item} with {location}{hand}",
needLocation:true,
needHand:true,
},

{
verb:"Empty",
template:"Empty the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Spread",
template:"Spread the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Mix",
template:"Mix the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Stir",
template:"Stir the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Press",
template:"Press the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Push down",
template:"Push down the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Pull out",
template:"Pull out the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Plug in",
template:"Plug in the {item}{hand}",
needLocation:false,
needHand:true,
},

{
verb:"Unplug",
template:"Unplug the {item}{hand}",
needLocation:false,
needHand:true,
},

];



export const verbs = verbTemplates.map(
(item)=>item.verb
);



export const items = [

"bottle",
"cup",
"plate",
"bowl",
"spoon",
"fork",
"knife",
"bread",
"sandwich",
"food",
"container",
"lid",
"pan",
"pot",

"shirt",
"pants",
"jacket",
"shoe",
"sock",
"cloth",
"towel",
"blanket",

"box",
"bag",
"trash",
"trash bag",
"paper",
"book",
"phone",
"remote",
"cable",
"key",

"scissors",
"brush",
"pen",
"marker",
"tape",

"cap",
"bottle cap",
"plastic bag",
"wrapper"

];



export const locations = [

"table",
"desk",
"bed",
"chair",
"floor",
"shelf",
"counter",
"cabinet",
"drawer",
"box",
"bag",
"container",
"washing machine",
"sink",
"trash bin"

];



export const hands = [

"right hand",
"left hand",
"both hands"

];