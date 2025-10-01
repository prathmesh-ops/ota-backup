import { FormProvider, useForm, SubmitHandler } from "react-hook-form";
import { Lesson } from "@prisma/client";
import TextInput from "./TextInput";
import TextAreaInput from "./TextAreaInput";
import SubmitInput from "./SubmitInput";

export type Inputs = {
  name: string;
  description: string;
};

type Props = {
  lesson?: Lesson;
  onSubmit: SubmitHandler<Inputs>;
  isLoading: boolean;
}

const LessonForm = ({ lesson, onSubmit, isLoading }: Props) => {
  const methods = useForm<Inputs>({ defaultValues: { name: lesson?.name, description: lesson?.description } });

  return (
    <FormProvider {...methods}>
      <form className='flex flex-col max-w-lg' onSubmit={methods.handleSubmit(onSubmit)}>
        <TextInput label='Name' name='name' options={{ required: true }} />
        <TextAreaInput label='Description' name='description' options={{ required: true }} />
        <SubmitInput value={`${lesson ? 'Update' : 'Create'} lesson`} isLoading={isLoading} />
      </form>
    </FormProvider>
  )
}

export default LessonForm;