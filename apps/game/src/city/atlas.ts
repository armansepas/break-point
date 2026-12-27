// The middle stop is the arrival point. East and west have their own terrain and workshops.
export const lands = [
 ["Nila","Apricot farms","Olive Market","Saffron windmills","#d2ad5e","#88ae54","#a2be75","#296550","#f58342"],
 ["Tariq","Cedar heights","Clockwork Gate","The glass causeway","#387963","#437579","#456099","#174b47","#fdb450"],
 ["Mina","Clay terraces","Copper Kitchens","Pepper canyon","#dfac77","#c67954","#a75448","#385c48","#ffc258"],
 ["Oren","The lock forest","The Stone Vault","Outbox caverns","#376863","#375984","#554e8d","#18395d","#61fce3"],
 ["Kai","Relay cliffs","Signal Harbor","Offset lagoon","#777691","#347384","#459897","#144460","#ffb967"],
 ["Leila","Claim fields","Dispatch Yard","Watchtower pass","#968869","#92815d","#af674a","#3c5948","#f9cd6e"],
 ["Fenn","Birch tundra","Lantern Heights","Aurora ridge","#a7c2c8","#678eaa","#576499","#254965","#c1f8ff"],
 ["Yara","Shipwright beach","Container Quay","Crane island","#e6c786","#509697","#36789b","#23636a","#ff925f"],
 ["Sam","Amber delta","Glass Observatory","The prism lake","#c3935d","#7c688c","#475e87","#473b65","#f9ce76"],
 ["Rin","Wild plum hill","Forecast Gardens","Cloud gardens","#cc83a1","#946d9a","#6a71a7","#6b3867","#ffacd9"],
 ["Eli","Ash valley","Echo Station","Ember summit","#6d6465","#614658","#924948","#362b49","#ff9568"],
 ["Zia","Lemon groves","Citrus Terrace","Sunset bluffs","#c9c25c","#90b259","#e2a567","#2c7557","#ffe558"],
] as const;
// A request, its asynchronous handoff, and the tools that run or observe them.
export const flows=[
 {title:"Order 42 · checkout to delivery",route:[0,1,2,3,4,5,11],edges:["POST /orders","basket + key","write order + event","publish orders.v1","save job","accepted → courier"]},
 {title:"Run the services",route:[6,7,1],edges:["start containers","expose gateway"]},
 {title:"Read the receipt",route:[3,8,9],edges:["count deliveries","compare ETA errors"]},
 {title:"Investigate a delay",route:[10,3,4,5],edges:["find receipt","check publication","check job lease"]},
];
