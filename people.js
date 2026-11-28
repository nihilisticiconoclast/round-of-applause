/*
 * Round of Applause: who's on the wheel.
 *
 * This is the list everyone sees; the wheel redraws itself to fit anywhere
 * from 2 to 40 people. The Edit tab on the page changes it in one browser
 * only. The original sample names are kept in people.sample.js.
 *
 * Each person needs a name and a message. Optional per person:
 *   from:   overrides the sign-off for that card, e.g. 'From the data team'
 *   colour: a hex colour for their wedge and card, e.g. '#ff4f8b'
 */
window.ROUND_OF_APPLAUSE = {
  // Shown at the foot of every card unless a person has their own `from`.
  signOff: 'From all of us',

  // Everyone gets their round of applause before anyone comes up again.
  // Set this to false to let people come up again sooner; nobody is ever
  // picked twice in a row either way. (It can also be switched on and off
  // from the Line-up panel.)
  everyoneOncePerRound: true,

  people: [
    {
      name: 'Mat',
      message: 'Mat brings a brilliant mix of good humour, calm thinking, and dependability to the team. Whether supporting PIMS, Development, or ELS, he’s someone people know they can count on, and his positive approach makes even the most challenging pieces of work feel a little easier.'
    },
    {
      name: 'Sanet',
      message: 'Sanet is one of those people who always seems to know the answer, no matter how complex the question. Her expertise, technical leadership, and commitment have played a huge part in the success of PIMS and many other important initiatives, and she’s always willing to share her knowledge and support those around her.'
    },
    {
      name: 'Dom',
      message: 'Dom approaches everything with professionalism, positivity, and a genuine willingness to help. Whether supporting partner queries or finding smarter ways to do things, he consistently brings enthusiasm and a solution-focused mindset that makes a real difference.'
    },
    {
      name: 'Sylwia',
      message: 'Sylwia is known for her professionalism, attention to detail, and approachable nature. She has made a fantastic contribution to both PIMS and BA BAU, always taking the time to understand what people need and helping ensure that great ideas are turned into meaningful outcomes.'
    },
    {
      name: 'Andi',
      message: 'Andi consistently goes above and beyond for both her colleagues and the wider team. Her proactive and thoughtful approach, combined with her willingness to step in wherever needed, has made a huge impact, and she has been instrumental in helping the team navigate change while continuing to deliver great results.'
    },
    {
      name: 'Louis',
      message: 'Louis has a real talent for taking established ways of working and finding opportunities to make them better. His commitment to improving key processes has created lasting benefits for the business, and his determination to get things right is greatly appreciated by those around him.'
    },
    {
      name: 'James',
      message: 'James has shown great initiative and determination in driving automation forward within the team. His passion for improving the way we work is helping to create more robust and efficient processes, and his enthusiasm for innovation is infectious.'
    },
    {
      name: 'Claudia',
      message: 'Claudia’s achievement in passing her Tableau certification is a wonderful accomplishment and a testament to her commitment to continuous learning and development. Alongside her contributions to PIMS readiness, she has consistently demonstrated dedication, professionalism, and a willingness to grow, making a valued contribution to both the team and the wider business.'
    },
    {
      name: 'Jasmine',
      message: 'Jasmine stepped up at exactly the right time and has done an incredible job taking ownership and keeping things moving forward. Her resilience, commitment, and ability to take on new challenges have been hugely appreciated, and her contribution has made a real difference across the team.'
    },
    {
      name: 'Muawwiz',
      message: 'Muawwiz is one of those people whose impact is felt everywhere, even if much of his work happens behind the scenes. He is always willing to help, thrives on solving difficult problems, and has earned a reputation as someone who can be relied upon when it really matters.'
    },
    {
      name: 'Favour',
      message: 'Favour has made a wonderful contribution through the support she provides to apprentices, interns, and graduates. Her willingness to invest in others and help them develop their skills is creating a positive impact that reaches far beyond our immediate team.'
    },
    {
      name: 'Will',
      message: 'Will combines outstanding technical expertise with a great sense of humour and an unwavering willingness to help others. No matter how complex the challenge, he’s always happy to get involved, and his personality and positivity make him a valued member of the team.'
    },
    {
      name: 'Jyothi',
      message: 'Jyothi brings incredible diligence, curiosity, and attention to detail to everything she does. Her analytical approach has helped the business better understand some of its most important challenges, and the insights she provides continue to add real value.'
    },
    {
      name: 'Ravi',
      message: 'Ravi is someone whose expertise and knowledge are relied upon across the team. His willingness to take ownership, support others, and provide trusted guidance has made a significant contribution to several important initiatives and has been greatly appreciated by colleagues.'
    },
    {
      name: 'Vinod',
      message: 'Vinod has been a driving force behind some of the team’s most exciting innovations. His enthusiasm for exploring new ideas, particularly in the AI space, has helped bring fresh thinking into the team and is creating opportunities for us to work in smarter and more effective ways.'
    },
    {
      name: 'Naren',
      message: 'Naren has become a trusted and respected member of the team through his reliability, professionalism, and commitment to delivering high-quality work. The confidence others place in him is a reflection of the strong relationships he has built and the consistently high standards he sets for himself.'
    },
    {
      name: 'Matthew',
      message: 'Matthew has taken on significant responsibilities with confidence and professionalism, seeing important pieces of work through to successful delivery. His dedication and dependable approach have made him a valued contributor and trusted colleague across the team.'
    },
    {
      name: 'Chris',
      message: 'Chris combines deep expertise with an approachable and friendly style that makes him a pleasure to work with. His knowledge of the Large Business area is second to none, and as he continues to take on increasingly high-profile work, he remains someone colleagues can always turn to for guidance, support, and insight.'
    },
    {
      name: 'Bri',
      message: 'Bri has made a fantastic impression since joining the team, bringing enthusiasm, knowledge, and an outstanding work ethic from day one. She has settled in seamlessly, built strong relationships across the team, and is already making a meaningful difference through the energy and commitment she brings to everything she does.'
    },
    {
      name: 'Alex',
      message: 'Alex has played a huge role in making data science more accessible and helping others see the value it can bring, particularly within the HNW proposition. His patience, willingness to explain complex topics, and supportive approach make him an excellent partner to work with, helping colleagues build confidence and understanding every step of the way.'
    }
  ]
};
