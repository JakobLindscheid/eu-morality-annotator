# **App Name**: Ethical Annotator

## Core Features:

- Document Display: Display EU law documents for annotation, with clear text formatting and structure, pulled from a secure cloud storage.
- Multi-Label Annotation: Enable multi-label annotation with the 10 moral foundations, allowing users to highlight specific words or phrases associated with each foundation within the document. Store annotations temporarily in local storage.
- User Authentication: Implement user authentication to track annotators and manage document assignments. Store the authentication credentials, and annotation results locally.

## Cloud Storage

After the user saves the annotations locally, the app will then send the data to the cloud. An API must be created and secured to save and retrieve the annotations. The file format for the annotations will be JSON.



## Style Guidelines:

- Primary color: Neutral gray (#F5F5F5) for a clean and professional look.
- Secondary color: Light blue (#E3F2FD) for interactive elements.
- Accent: Teal (#008080) for highlights and call-to-actions.
- Clean and intuitive layout with clear sections for document display, annotation options, and user information.
- Use simple and recognizable icons for each moral foundation to aid in quick selection.

## Original User Request:
I need to build an annotation interface for multi-label document classification. The classes are the 10 moral foundations from moral foundation theory and the goal is to label EU law documents. I also want to highlight some words corresponding to each foundation in the shown document. Annotation results should be stored in the cloud somehow. Annotators need to authenticate, because they will first each annotate the same document and then start to get different ones.
  