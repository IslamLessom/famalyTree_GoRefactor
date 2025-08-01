import React, { useState } from "react";
import {
  Modal,
  Form,
  Input,
  DatePicker,
  Button,
  message,
  Select,
  Checkbox,
} from "antd";
import {
  createSpouse,
  createChild,
} from "../../../../shared/api/relationshipApi";
import { FamilyMember } from "../../../../shared/types/member";
import { formatDateToISO } from "../../../../shared/utils/dateUtils";

const { Option } = Select;

interface AddRelationshipModalProps {
  visible: boolean;
  onClose: () => void;
  member: FamilyMember;
  relationshipType: "spouse" | "child";
  onSuccess: () => void;
  isFormerSpouse?: boolean; // Новый параметр
  isForPair?: boolean; // Новый параметр - для пары
}

export const AddRelationshipModal: React.FC<AddRelationshipModalProps> = ({
  visible,
  onClose,
  member,
  relationshipType,
  onSuccess,
  isFormerSpouse = false, // По умолчанию false
  isForPair = false, // По умолчанию false
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isFormerSpouseChecked, setIsFormerSpouseChecked] =
    useState(isFormerSpouse);

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const {
        name,
        birthday,
        parentType,
        livesWithParents,
        actualParentName,
        actualParentInfo,
      } = values;

      if (relationshipType === "spouse") {
        await createSpouse({
          name,
          birthday: formatDateToISO(birthday),
          spouseId: member._id!,
          isFormerSpouse: isFormerSpouseChecked, // Используем состояние чекбокса
          existingMemberName: member.name, // Передаем имя существующего члена семьи
          isForPair: isForPair, // Передаем параметр isForPair
        });
        message.success(
          isFormerSpouseChecked
            ? "Бывшая жена/муж успешно добавлен(а)!"
            : "Супруг успешно добавлен!"
        );
      } else {
        // Для ребенка определяем тип родителя
        const finalParentType = parentType || "father"; // По умолчанию отец
        await createChild({
          name,
          birthday: formatDateToISO(birthday),
          parentId: member._id!,
          parentType: finalParentType,
          livesWithParents: livesWithParents !== false, // По умолчанию true
          actualParentName: actualParentName || null,
          actualParentInfo: actualParentInfo || null,
        });
        message.success("Ребенок успешно добавлен!");
      }

      form.resetFields();
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Ошибка при создании связи:", error);
      message.error("Произошла ошибка при создании связи");
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    const title =
      relationshipType === "spouse"
        ? isFormerSpouseChecked
          ? `Добавить бывшую жену/мужа для ${member.name}`
          : `Добавить супруга для ${member.name}`
        : `Добавить ребенка для ${member.name}`;

    return title;
  };

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={500}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          birthday: null,
          parentType: "father",
        }}
      >
        <Form.Item
          name="name"
          label="Имя"
          rules={[
            { required: true, message: "Пожалуйста, введите имя" },
            { min: 2, message: "Имя должно содержать минимум 2 символа" },
          ]}
        >
          <Input placeholder="Введите имя" />
        </Form.Item>

        <Form.Item
          name="birthday"
          label="Дата рождения"
          rules={[
            { required: true, message: "Пожалуйста, выберите дату рождения" },
          ]}
        >
          <DatePicker
            style={{ width: "100%" }}
            placeholder="Выберите дату рождения"
            format="DD.MM.YYYY"
          />
        </Form.Item>

        {relationshipType === "spouse" && (
          <Form.Item>
            <Checkbox
              checked={isFormerSpouseChecked}
              onChange={(e) => setIsFormerSpouseChecked(e.target.checked)}
            >
              Бывший супруг (разведены)
            </Checkbox>
          </Form.Item>
        )}

        {relationshipType === "child" && (
          <>
            <Form.Item
              name="parentType"
              label="Тип родителя"
              rules={[
                {
                  required: true,
                  message: "Пожалуйста, выберите тип родителя",
                },
              ]}
            >
              <Select placeholder="Выберите тип родителя">
                <Option value="father">Отец</Option>
                <Option value="mother">Мать</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="livesWithParents"
              label="Живет с родителями"
              valuePropName="checked"
              initialValue={true}
            >
              <Checkbox>Ребенок живет с родителями из этой пары</Checkbox>
            </Form.Item>

            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) =>
                prevValues.livesWithParents !== currentValues.livesWithParents
              }
            >
              {({ getFieldValue }) => {
                const livesWithParents = getFieldValue("livesWithParents");
                return !livesWithParents ? (
                  <>
                    <Form.Item
                      name="actualParentName"
                      label="Имя настоящего родителя"
                      rules={[
                        {
                          required: true,
                          message: "Пожалуйста, введите имя родителя",
                        },
                      ]}
                    >
                      <Input placeholder="Введите имя родителя, с которым живет ребенок" />
                    </Form.Item>

                    <Form.Item
                      name="actualParentInfo"
                      label="Информация о родителе"
                    >
                      <Input.TextArea
                        placeholder="Дополнительная информация о родителе (например, причина раздельного проживания)"
                        rows={3}
                      />
                    </Form.Item>
                  </>
                ) : null;
              }}
            </Form.Item>
          </>
        )}

        <Form.Item>
          <div
            style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}
          >
            <Button onClick={onClose}>Отмена</Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              {relationshipType === "spouse"
                ? isFormerSpouseChecked
                  ? "Добавить бывшую жену/мужа"
                  : "Добавить супруга"
                : "Добавить ребенка"}
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};
