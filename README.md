# EU Morality Annotator

![Screenshot of the annotation tool](screenshot.png)

This is an annotation interface for labeling EU law documents with moral foundations. It uses Firebase for hosting and storing the data.  
It was developed for a one-time project, so you probably have to customize it for reuse.

# Setup

1. Clone the repository.
2. Install dependencies.
```
npm install
```
3. Setup a Firebase project.
4. Create `.env` file and enter the details provided in the Firebase console.
```
API_KEY=
AUTH_DOMAIN=
PROJECT_ID=
STORAGE_BUCKET=
MESSAGING_SENDER_ID=
APP_ID=
```
5. Create a Firebase Storage bucket with the following files:  

| File | Description |
| --- | ----------- |
| `whitelist.csv` | A list of usernames that can be entered in the login panel. |
| `mandatory_ids.csv`   | A list of document ids that are mandatory for all users to annotate. These will be shown first and cannot be skipped. |
| `non_mandatory_ids.csv` | A list of document ids that will be shown after the mandatory ones are completed. Only documents that were not previously annotated will be shown. |

6. Add the documents in a `documents/` directory. Each document should be a JSON file `<document_id>.json` with the following structure:
```
{
    "cellarIds": <document id>,
    "workTypes": <document type>,
    "subjects": <string of document subjects separated by |>
    "dates": <publishing date>,
    "mandatory": <boolean indicating whether the document can be skipped>,
    "text": <document text>
}
```
Words can be shown in bold if formatted like this in the `text` field: `<\/b>word<\/b>`.

7. Start the server.
```
npm run
```