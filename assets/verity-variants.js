// Color descriptions: https://verityminecraft.fandom.com/wiki/Verity_Variants
// CSS approximations, not official color codes. Shapes/faces remain the supplied Verity artwork.
(function(root){
 root.VerityVariants = [
 ['verity','Verity','yellow','none'],
 ['cruelty','Cruelty','red','hue-rotate(-48deg) saturate(1.4)'],
 ['curiosity','Curiosity','green','hue-rotate(75deg)'],
 ['falsity','Falsity','blue','hue-rotate(185deg)'],
 ['lovity','Lovity','pink','hue-rotate(275deg) saturate(.65)'],
 ['moggity','Moggity','yellow','none'],['obesity','Obesity','yellow','none'],
 ['falbesity','Falbesity','blue','hue-rotate(185deg)'],
 ['curiobesity','Curiobesity','green','hue-rotate(75deg)'],
 ['lobesity','Lobesity','pink','hue-rotate(275deg) saturate(.65)'],
 ['freakity','Freakity','yellow','none'],
 ['eclipsity','Eclipsity','black','grayscale(1) brightness(.22)'],
 ['manipulity','Manipulity','purple','hue-rotate(245deg) saturate(1.8) brightness(.85)'],
 ['larpity','Larpity','green','hue-rotate(75deg)'],
 ['calamity','Calamity','orange','hue-rotate(-25deg)'],
 ['godverity','God Verity','white','grayscale(1) brightness(1.8)'],
 ['stupidity','Stupidity','pink and orange','hue-rotate(305deg)'],
 ['nullity','Nullity','black','grayscale(1) brightness(.22)'],
 ['monstrosity','Monstrosity','chartreuse','hue-rotate(30deg)'],
 ['pinkverity','Pink Verity','pink','hue-rotate(275deg) saturate(.65)'],
 ['veritysbrother',"Verity’s Brother",'white','grayscale(1) brightness(1.8)']
 ].map(([slug,name,color,filter])=>({slug,name,color,filter}));
})(typeof window!=='undefined'?window:globalThis);
